import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SETUP-STRIPE] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    // Define the products and prices we need
    const productDefinitions = [
      {
        name: "Basic Plan",
        description: "Haladó felhasználóknak - 25 blueprint, összes géptípus",
        priceAmount: 2990,
        priceKey: "basic"
      },
      {
        name: "Premium Plan", 
        description: "Professzionális használatra - Korlátlan blueprint, API hozzáférés",
        priceAmount: 7990,
        priceKey: "premium"
      },
      {
        name: "Enterprise Plan",
        description: "Vállalatoknak - Dedikált támogatás, egyedi integráció",
        priceAmount: 19990,
        priceKey: "enterprise"
      }
    ];

    const createdPrices: Record<string, { productId: string; priceId: string; amount: number }> = {};

    for (const def of productDefinitions) {
      logStep(`Processing ${def.name}`);

      // Check if product already exists
      const existingProducts = await stripe.products.search({
        query: `name:'${def.name}'`,
        limit: 1
      });

      let product: Stripe.Product;
      
      if (existingProducts.data.length > 0) {
        product = existingProducts.data[0];
        logStep(`Found existing product: ${product.id}`);
      } else {
        product = await stripe.products.create({
          name: def.name,
          description: def.description,
          metadata: {
            plan_key: def.priceKey
          }
        });
        logStep(`Created product: ${product.id}`);
      }

      // Check if price already exists for this product
      const existingPrices = await stripe.prices.list({
        product: product.id,
        active: true,
        limit: 10
      });

      const matchingPrice = existingPrices.data.find(
        p => p.unit_amount === def.priceAmount * 100 && 
             p.recurring?.interval === 'month' &&
             p.currency === 'huf'
      );

      let price: Stripe.Price;

      if (matchingPrice) {
        price = matchingPrice;
        logStep(`Found existing price: ${price.id}`);
      } else {
        price = await stripe.prices.create({
          product: product.id,
          unit_amount: def.priceAmount * 100, // Stripe uses smallest currency unit
          currency: 'huf',
          recurring: {
            interval: 'month'
          },
          metadata: {
            plan_key: def.priceKey
          }
        });
        logStep(`Created price: ${price.id}`);
      }

      createdPrices[def.priceKey] = {
        productId: product.id,
        priceId: price.id,
        amount: def.priceAmount
      };
    }

    logStep("All products and prices ready", createdPrices);

    return new Response(JSON.stringify({
      success: true,
      message: "Stripe products and prices are ready",
      prices: createdPrices,
      instructions: "Copy these price IDs to your PricingTable.tsx component"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ 
      error: errorMessage 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
