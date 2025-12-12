import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.53.0";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("[PAYPAL-WEBHOOK] Webhook received");

    const body = await req.json();
    const eventType = body.event_type;
    const resource = body.resource;

    console.log("[PAYPAL-WEBHOOK] Event type:", eventType);
    console.log("[PAYPAL-WEBHOOK] Resource:", JSON.stringify(resource, null, 2));

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    switch (eventType) {
      case "PAYMENT.CAPTURE.COMPLETED":
      case "CHECKOUT.ORDER.APPROVED": {
        console.log("[PAYPAL-WEBHOOK] Processing payment completion");
        
        const orderId = resource.id || resource.supplementary_data?.related_ids?.order_id;
        const amount = resource.amount?.value || resource.purchase_units?.[0]?.amount?.value;
        const currency = resource.amount?.currency_code || resource.purchase_units?.[0]?.amount?.currency_code;
        const payerEmail = resource.payer?.email_address;
        const payerName = resource.payer?.name?.given_name || "Előfizető";

        if (orderId) {
          // Update payment status
          const { error: paymentError } = await supabase
            .from('payments')
            .update({ status: 'completed' })
            .eq('stripe_session_id', orderId);

          if (paymentError) {
            console.log("[PAYPAL-WEBHOOK] Payment update error:", paymentError);
          }

          // Send confirmation email
          if (payerEmail) {
            try {
              await resend.emails.send({
                from: "Előfizetés <onboarding@resend.dev>",
                to: [payerEmail],
                subject: "Sikeres fizetés – Előfizetés aktiválva!",
                html: `
                  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1 style="color: #10b981;">Sikeres fizetés!</h1>
                    <p>Kedves ${payerName},</p>
                    <p>A fizetésed sikeresen teljesült!</p>
                    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                      <p><strong>Összeg:</strong> ${amount} ${currency}</p>
                      <p><strong>Rendelés azonosító:</strong> ${orderId}</p>
                    </div>
                    <p>Az előfizetésed most aktív. Köszönjük a bizalmat!</p>
                    <p>Üdvözlettel,<br>A csapat</p>
                  </div>
                `,
              });
              console.log("[PAYPAL-WEBHOOK] Confirmation email sent to:", payerEmail);
            } catch (emailError) {
              console.log("[PAYPAL-WEBHOOK] Email error:", emailError);
            }
          }
        }
        break;
      }

      case "PAYMENT.CAPTURE.REFUNDED":
      case "PAYMENT.SALE.REFUNDED": {
        console.log("[PAYPAL-WEBHOOK] Processing refund");
        
        const orderId = resource.id;
        
        // Update payment status to refunded
        const { error } = await supabase
          .from('payments')
          .update({ status: 'refunded' })
          .eq('stripe_session_id', orderId);

        if (error) {
          console.log("[PAYPAL-WEBHOOK] Refund update error:", error);
        }
        break;
      }

      case "CUSTOMER.DISPUTE.CREATED": {
        console.log("[PAYPAL-WEBHOOK] Dispute created");
        // Log dispute for admin review
        break;
      }

      default:
        console.log("[PAYPAL-WEBHOOK] Unhandled event type:", eventType);
    }

    // Log webhook event
    console.log("[PAYPAL-WEBHOOK] Event processed successfully");

    return new Response(
      JSON.stringify({ received: true, event_type: eventType }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error("[PAYPAL-WEBHOOK] Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
