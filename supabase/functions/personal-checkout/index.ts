import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, data?: unknown) =>
  console.log(`[PERSONAL-CHECKOUT] ${step}${data ? ` - ${JSON.stringify(data)}` : ""}`);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { offerId, customAmount, buyerEmail } = await req.json();
    if (!offerId) throw new Error("offerId required");

    // Load the offer (server-side, bypasses RLS via service role)
    const { data: offer, error: offerError } = await supabase
      .from("personal_stripe_offers")
      .select("id, user_id, name, description, mode, price_amount, currency, stripe_price_id, allow_custom_amount, min_amount, interval, active")
      .eq("id", offerId)
      .eq("active", true)
      .maybeSingle();

    if (offerError || !offer) throw new Error("Offer not found or inactive");
    log("Offer loaded", { offerId, mode: offer.mode });

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const origin = req.headers.get("origin") || "https://kodmesterek-90.lovable.app";

    let lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    let mode: "payment" | "subscription" = "payment";

    if (offer.mode === "subscription") {
      mode = "subscription";
      if (!offer.stripe_price_id) throw new Error("Subscription offer missing stripe_price_id");
      lineItems = [{ price: offer.stripe_price_id, quantity: 1 }];
    } else if (offer.mode === "custom") {
      mode = "payment";
      const amt = Number(customAmount);
      if (!amt || amt <= 0) throw new Error("Custom amount required");
      if (offer.min_amount && amt < Number(offer.min_amount)) {
        throw new Error(`Min amount: ${offer.min_amount} ${offer.currency}`);
      }
      lineItems = [{
        price_data: {
          currency: offer.currency,
          product_data: { name: offer.name, description: offer.description ?? undefined },
          unit_amount: Math.round(amt * 100),
        },
        quantity: 1,
      }];
    } else {
      // one-time payment
      mode = "payment";
      if (offer.stripe_price_id) {
        lineItems = [{ price: offer.stripe_price_id, quantity: 1 }];
      } else {
        if (!offer.price_amount) throw new Error("Offer missing price");
        lineItems = [{
          price_data: {
            currency: offer.currency,
            product_data: { name: offer.name, description: offer.description ?? undefined },
            unit_amount: Math.round(Number(offer.price_amount) * 100),
          },
          quantity: 1,
        }];
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode,
      line_items: lineItems,
      customer_email: buyerEmail || undefined,
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment-canceled`,
      metadata: {
        offer_id: offer.id,
        owner_user_id: offer.user_id,
        offer_name: offer.name,
      },
    });

    log("Session created", { id: session.id });

    return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    log("ERROR", { msg });
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
