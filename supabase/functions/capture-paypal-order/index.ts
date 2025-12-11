import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CaptureRequest {
  orderId: string;
}

const logStep = (step: string, details?: any) => {
  console.log(`[CAPTURE-PAYPAL-ORDER] ${step}`, details ? JSON.stringify(details) : "");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const clientId = Deno.env.get("PAYPAL_CLIENT_ID");
    const clientSecret = Deno.env.get("PAYPAL_CLIENT_SECRET");
    
    if (!clientId || !clientSecret) {
      throw new Error("PayPal credentials not configured");
    }

    logStep("Getting PayPal access token");
    
    // Get PayPal access token (SANDBOX MODE)
    const authResponse = await fetch("https://api-m.sandbox.paypal.com/v1/oauth2/token", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    if (!authResponse.ok) {
      throw new Error("PayPal authentication failed");
    }

    const authData = await authResponse.json();
    const accessToken = authData.access_token;
    logStep("Got PayPal access token");

    // Parse request
    const { orderId }: CaptureRequest = await req.json();
    logStep("Capture request", { orderId });

    // Get user from Supabase
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authHeader = req.headers.get("Authorization");
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader || "" } },
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error("User not authenticated");
    }
    logStep("User authenticated", { userId: user.id });

    // Capture PayPal order (SANDBOX MODE)
    const captureResponse = await fetch(`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderId}/capture`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!captureResponse.ok) {
      const errorText = await captureResponse.text();
      logStep("PayPal capture failed", { status: captureResponse.status, error: errorText });
      throw new Error(`PayPal capture failed: ${errorText}`);
    }

    const captureData = await captureResponse.json();
    logStep("PayPal order captured", { status: captureData.status });

    if (captureData.status !== "COMPLETED") {
      throw new Error("Payment not completed");
    }

    // Extract plan info from custom_id
    const customId = captureData.purchase_units?.[0]?.payments?.captures?.[0]?.custom_id ||
                     captureData.purchase_units?.[0]?.custom_id;
    
    let planInfo = { planId: "basic", planName: "Basic" };
    try {
      if (customId) {
        planInfo = JSON.parse(customId);
      }
    } catch (e) {
      logStep("Could not parse custom_id", { customId });
    }

    // Update subscriber in database using service role
    const adminSupabase = createClient(supabaseUrl, serviceRoleKey);

    // Calculate subscription end date (1 month from now)
    const subscriptionEnd = new Date();
    subscriptionEnd.setMonth(subscriptionEnd.getMonth() + 1);

    // Update or insert subscriber record
    const { error: upsertError } = await adminSupabase
      .from("subscribers")
      .upsert({
        user_id: user.id,
        email: user.email!,
        subscribed: true,
        subscription_tier: planInfo.planId,
        subscription_end: subscriptionEnd.toISOString(),
        updated_at: new Date().toISOString(),
      }, {
        onConflict: "email",
      });

    if (upsertError) {
      logStep("Database update failed", { error: upsertError.message });
      // Don't throw - payment was successful, just log the error
    } else {
      logStep("Subscription updated successfully");
    }

    // Record payment
    await adminSupabase.from("payments").insert({
      user_id: user.id,
      amount: parseFloat(captureData.purchase_units?.[0]?.payments?.captures?.[0]?.amount?.value || "0"),
      currency: "HUF",
      status: "completed",
      tier: planInfo.planId,
    });

    return new Response(
      JSON.stringify({
        success: true,
        status: captureData.status,
        planId: planInfo.planId,
        planName: planInfo.planName,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    logStep("Error", { message: error.message });
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
