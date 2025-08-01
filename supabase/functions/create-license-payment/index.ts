import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PaymentRequest {
  licenseLevel: 'basic' | 'pro' | 'enterprise';
  durationMonths: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Create Supabase client using the anon key for user authentication
  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    console.log("🚀 License payment session creation started");

    // Parse request body
    const { licenseLevel, durationMonths }: PaymentRequest = await req.json();
    console.log("📋 Payment request:", { licenseLevel, durationMonths });

    // Retrieve authenticated user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Authorization header hiányzik");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    
    if (!user?.email) {
      throw new Error("Felhasználó nincs bejelentkezve vagy email cím nem elérhető");
    }

    console.log("👤 Felhasználó azonosítva:", { userId: user.id, email: user.email });

    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });

    // Check if a Stripe customer record exists for this user
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      console.log("💳 Meglévő Stripe ügyfél:", customerId);
    } else {
      console.log("💳 Új Stripe ügyfél lesz létrehozva");
    }

    // Calculate price based on level (HUF 2990 for basic)
    const basePrice = 2990; // HUF
    let unitAmount = basePrice;
    
    // Price multipliers for different levels
    switch (licenseLevel) {
      case 'basic':
        unitAmount = basePrice;
        break;
      case 'pro':
        unitAmount = basePrice * 2; // 5980 HUF
        break;
      case 'enterprise':
        unitAmount = basePrice * 4; // 11960 HUF
        break;
    }

    // Adjust price for duration (discount for longer periods)
    const durationMultiplier = durationMonths > 12 ? 0.8 : durationMonths > 6 ? 0.9 : 1;
    unitAmount = Math.round(unitAmount * durationMonths * durationMultiplier);

    console.log("💰 Ár kalkulálva:", { 
      licenseLevel, 
      durationMonths, 
      unitAmount, 
      currency: "HUF" 
    });

    // Create a one-time payment session for license purchase
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [
        {
          price_data: {
            currency: "huf",
            product_data: { 
              name: `QBank Shield Licenc - ${licenseLevel.toUpperCase()}`,
              description: `${durationMonths} hónapos kvantumbiztos licenc`
            },
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${req.headers.get("origin")}/license-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get("origin")}/license-canceled`,
      metadata: {
        user_id: user.id,
        license_level: licenseLevel,
        duration_months: durationMonths.toString(),
      },
    });

    // Store pending order in Supabase using service role
    const supabaseService = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    await supabaseService.from("license_orders").insert({
      user_id: user.id,
      user_email: user.email,
      stripe_session_id: session.id,
      license_level: licenseLevel,
      duration_months: durationMonths,
      amount: unitAmount,
      currency: "HUF",
      status: "pending",
      created_at: new Date().toISOString()
    });

    console.log("✅ Checkout session létrehozva:", session.id);

    return new Response(JSON.stringify({ 
      url: session.url,
      sessionId: session.id 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("❌ Hiba a payment session létrehozásában:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "Ismeretlen hiba történt" 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});