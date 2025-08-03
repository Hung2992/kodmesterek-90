import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CheckoutRequest {
  tier: 'basic' | 'premium' | 'enterprise';
  billingPeriod: 'monthly' | 'yearly';
}

// Helper logging function for debugging
const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // Validate environment variables
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    // Create Supabase client using the anon key for user authentication
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Authorization header hiányzik");
    logStep("Authorization header found");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("Felhasználó nincs bejelentkezve vagy email cím nem elérhető");
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Parse request body
    const { tier, billingPeriod }: CheckoutRequest = await req.json();
    logStep("Checkout request", { tier, billingPeriod });

    // Validate request
    if (!['basic', 'premium', 'enterprise'].includes(tier)) {
      throw new Error("Érvénytelen subscription tier");
    }
    if (!['monthly', 'yearly'].includes(billingPeriod)) {
      throw new Error("Érvénytelen billing periódus");
    }

    // Initialize Stripe
    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    // Define pricing (you'll need to replace these with your actual Stripe Price IDs)
    const priceMapping = {
      basic: {
        monthly: "price_basic_monthly", // Replace with actual Stripe price ID
        yearly: "price_basic_yearly"    // Replace with actual Stripe price ID
      },
      premium: {
        monthly: "price_premium_monthly", // Replace with actual Stripe price ID
        yearly: "price_premium_yearly"    // Replace with actual Stripe price ID
      },
      enterprise: {
        monthly: "price_enterprise_monthly", // Replace with actual Stripe price ID
        yearly: "price_enterprise_yearly"    // Replace with actual Stripe price ID
      }
    };

    const priceId = priceMapping[tier][billingPeriod];
    logStep("Price ID determined", { tier, billingPeriod, priceId });

    // Check if customer already exists
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Existing Stripe customer found", { customerId });
    } else {
      logStep("Creating new Stripe customer");
    }

    // Create checkout session
    const origin = req.headers.get("origin") || "http://localhost:3000";
    
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${origin}/license-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/license-canceled`,
      metadata: {
        user_id: user.id,
        user_email: user.email,
        subscription_tier: tier,
        billing_period: billingPeriod,
      },
      subscription_data: {
        metadata: {
          user_id: user.id,
          user_email: user.email,
          subscription_tier: tier,
        },
      },
      customer_update: {
        address: "auto",
      },
      tax_id_collection: {
        enabled: true,
      },
      allow_promotion_codes: true,
    });

    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(JSON.stringify({ 
      url: session.url,
      sessionId: session.id 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Ismeretlen hiba történt";
    logStep("ERROR in create-checkout-session", { message: errorMessage });
    return new Response(JSON.stringify({ 
      error: errorMessage 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});