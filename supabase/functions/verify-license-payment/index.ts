import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface VerificationRequest {
  sessionId: string;
}

// Token generation function
function generateLicenseToken(userEmail: string, level: string): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 15);
  const salt = 'qbank-shield-2025';
  
  const combined = `${userEmail}-${level}-${timestamp}-${random}-${salt}`;
  const hash = btoa(combined).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
  
  return `qbs_${hash}`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("🔍 License payment verification started");

    const { sessionId }: VerificationRequest = await req.json();
    console.log("📋 Verifying session:", sessionId);

    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });

    // Retrieve the checkout session
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    console.log("💳 Session status:", session.payment_status);

    if (session.payment_status !== 'paid') {
      return new Response(JSON.stringify({ 
        success: false, 
        error: "Payment not completed" 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Use service role to update database
    const supabaseService = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get order details from metadata
    const userId = session.metadata?.user_id;
    const licenseLevel = session.metadata?.license_level;
    const durationMonths = parseInt(session.metadata?.duration_months || "12");

    if (!userId || !licenseLevel) {
      throw new Error("Missing metadata in session");
    }

    // Calculate expiration date
    const now = new Date();
    const expiresAt = new Date(now.getTime() + durationMonths * 30 * 24 * 60 * 60 * 1000);

    // Generate license token
    const licenseToken = generateLicenseToken(session.customer_email || "", licenseLevel);

    // Create the license
    const { data: licenseData, error: licenseError } = await supabaseService
      .from("licenses")
      .insert({
        id: crypto.randomUUID(),
        user_id: userId,
        owner: session.customer_email,
        level: licenseLevel,
        token: licenseToken,
        issued_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
        status: 'valid',
        created_at: now.toISOString()
      })
      .select()
      .single();

    if (licenseError) {
      console.error("❌ Error creating license:", licenseError);
      throw new Error("Failed to create license");
    }

    // Update order status
    await supabaseService
      .from("license_orders")
      .update({ 
        status: "completed",
        license_id: licenseData.id,
        completed_at: now.toISOString()
      })
      .eq("stripe_session_id", sessionId);

    console.log("✅ License created successfully:", licenseData.id);

    return new Response(JSON.stringify({ 
      success: true,
      license: {
        id: licenseData.id,
        token: licenseToken,
        level: licenseLevel,
        expiresAt: expiresAt.toISOString()
      }
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("❌ Error in payment verification:", error);
    return new Response(JSON.stringify({ 
      success: false,
      error: error instanceof Error ? error.message : "Unknown error" 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});