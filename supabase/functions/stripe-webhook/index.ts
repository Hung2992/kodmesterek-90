import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Helper logging function for debugging
const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Webhook received");

    // Validate environment variables
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    if (!webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
    
    logStep("Environment variables validated");

    // Initialize Stripe
    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    // Get the raw body and signature
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");
    
    if (!signature) {
      throw new Error("Missing stripe-signature header");
    }

    logStep("Signature found, validating webhook");

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      logStep("Webhook signature validated", { eventType: event.type, eventId: event.id });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      logStep("Webhook signature validation failed", { error: errorMessage });
      return new Response(`Webhook signature verification failed: ${errorMessage}`, { 
        status: 400,
        headers: corsHeaders 
      });
    }

    // Initialize Supabase client with service role key to bypass RLS
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // =========================================================================
    // REPLAY ATTACK PROTECTION
    // Check if this event has already been processed
    // =========================================================================
    const { data: existingEvent, error: checkError } = await supabaseClient
      .from('processed_stripe_events')
      .select('id')
      .eq('id', event.id)
      .maybeSingle();

    if (checkError) {
      logStep("Error checking for existing event", { error: checkError.message });
      // Continue processing - better to have duplicates than miss events
    }

    if (existingEvent) {
      logStep("Event already processed - potential replay attack blocked", { eventId: event.id });
      return new Response(JSON.stringify({ 
        received: true, 
        duplicate: true,
        message: 'Event already processed'
      }), { 
        status: 200,  // Return 200 to prevent Stripe retry
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    // Mark event as being processed BEFORE handling (idempotency)
    const { error: insertError } = await supabaseClient
      .from('processed_stripe_events')
      .insert({ 
        id: event.id, 
        event_type: event.type,
        payload_hash: await hashPayload(body)
      });

    if (insertError) {
      // If insert fails due to duplicate, another instance is processing
      if (insertError.code === '23505') { // Unique violation
        logStep("Concurrent processing detected", { eventId: event.id });
        return new Response(JSON.stringify({ 
          received: true, 
          message: 'Event is being processed by another instance'
        }), { 
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
      logStep("Error marking event as processed", { error: insertError.message });
    }

    // Process webhook events
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Processing subscription event", { 
          subscriptionId: subscription.id, 
          customerId: subscription.customer,
          status: subscription.status 
        });

        // Get customer details
        const customer = await stripe.customers.retrieve(subscription.customer as string);
        if (!customer || customer.deleted) {
          logStep("Customer not found or deleted", { customerId: subscription.customer });
          break;
        }

        const customerEmail = (customer as Stripe.Customer).email;
        if (!customerEmail) {
          logStep("Customer has no email", { customerId: subscription.customer });
          break;
        }

        // Determine subscription tier from price
        let subscriptionTier = "Basic";
        if (subscription.items.data.length > 0) {
          const priceId = subscription.items.data[0].price.id;
          const price = await stripe.prices.retrieve(priceId);
          const amount = price.unit_amount || 0;
          
          if (amount <= 999) {
            subscriptionTier = "Basic";
          } else if (amount <= 1999) {
            subscriptionTier = "Premium";
          } else {
            subscriptionTier = "Enterprise";
          }
        }

        const isActive = subscription.status === "active";
        const subscriptionEnd = subscription.current_period_end 
          ? new Date(subscription.current_period_end * 1000).toISOString()
          : null;

        logStep("Updating subscriber in database", {
          email: customerEmail,
          subscribed: isActive,
          tier: subscriptionTier,
          endDate: subscriptionEnd
        });

        // Update subscribers table
        const { error } = await supabaseClient
          .from("subscribers")
          .upsert({
            email: customerEmail,
            stripe_customer_id: subscription.customer as string,
            subscribed: isActive,
            subscription_tier: subscriptionTier,
            subscription_end: subscriptionEnd,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'email' });

        if (error) {
          logStep("Error updating subscriber", { error: error.message });
          throw new Error(`Database update failed: ${error.message}`);
        }

        logStep("Subscriber updated successfully");
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Processing subscription deletion", { 
          subscriptionId: subscription.id, 
          customerId: subscription.customer 
        });

        // Get customer details
        const customer = await stripe.customers.retrieve(subscription.customer as string);
        if (!customer || customer.deleted) {
          logStep("Customer not found or deleted", { customerId: subscription.customer });
          break;
        }

        const customerEmail = (customer as Stripe.Customer).email;
        if (!customerEmail) {
          logStep("Customer has no email", { customerId: subscription.customer });
          break;
        }

        logStep("Marking subscription as cancelled", { email: customerEmail });

        // Mark subscription as cancelled
        const { error } = await supabaseClient
          .from("subscribers")
          .upsert({
            email: customerEmail,
            stripe_customer_id: subscription.customer as string,
            subscribed: false,
            subscription_tier: null,
            subscription_end: null,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'email' });

        if (error) {
          logStep("Error updating cancelled subscription", { error: error.message });
          throw new Error(`Database update failed: ${error.message}`);
        }

        logStep("Subscription marked as cancelled successfully");
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Processing successful payment", { 
          invoiceId: invoice.id, 
          customerId: invoice.customer,
          subscriptionId: invoice.subscription
        });

        // Only process subscription invoices
        if (!invoice.subscription) {
          logStep("Not a subscription invoice, skipping");
          break;
        }

        // Get customer details
        const customer = await stripe.customers.retrieve(invoice.customer as string);
        if (!customer || customer.deleted) {
          logStep("Customer not found or deleted", { customerId: invoice.customer });
          break;
        }

        const customerEmail = (customer as Stripe.Customer).email;
        if (!customerEmail) {
          logStep("Customer has no email", { customerId: invoice.customer });
          break;
        }

        // Get subscription details to update end date
        const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
        const subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();

        logStep("Updating subscription end date after payment", {
          email: customerEmail,
          endDate: subscriptionEnd
        });

        // Update subscription end date
        const { error } = await supabaseClient
          .from("subscribers")
          .update({
            subscription_end: subscriptionEnd,
            updated_at: new Date().toISOString(),
          })
          .eq('email', customerEmail);

        if (error) {
          logStep("Error updating subscription end date", { error: error.message });
          throw new Error(`Database update failed: ${error.message}`);
        }

        logStep("Subscription end date updated successfully");
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Processing failed payment", { 
          invoiceId: invoice.id, 
          customerId: invoice.customer,
          subscriptionId: invoice.subscription
        });

        // Only process subscription invoices
        if (!invoice.subscription) {
          logStep("Not a subscription invoice, skipping");
          break;
        }

        // Get customer details
        const customer = await stripe.customers.retrieve(invoice.customer as string);
        if (!customer || customer.deleted) {
          logStep("Customer not found or deleted", { customerId: invoice.customer });
          break;
        }

        const customerEmail = (customer as Stripe.Customer).email;
        if (!customerEmail) {
          logStep("Customer has no email", { customerId: invoice.customer });
          break;
        }

        logStep("Payment failed for subscription", { email: customerEmail });

        // Note: We don't immediately cancel the subscription here,
        // as Stripe usually gives customers a grace period.
        // The subscription.deleted event will handle actual cancellation.
        
        break;
      }

      default:
        logStep("Unhandled event type", { eventType: event.type });
        break;
    }

    logStep("Webhook processed successfully", { eventType: event.type, eventId: event.id });

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    logStep("ERROR in stripe-webhook", { message: errorMessage });
    
    return new Response(JSON.stringify({ 
      error: errorMessage 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

// Helper function to hash payload for integrity checking
async function hashPayload(payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(payload);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 64);
}
