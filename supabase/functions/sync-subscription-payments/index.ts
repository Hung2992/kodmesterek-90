import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SubscriptionPaymentEvent {
  user: string;
  receiver: string;
  amount: string;
  tier: number;
  isYearly: boolean;
  transactionHash: string;
  blockNumber: number;
  chainId: number;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse the event data from the webhook
    const payload: SubscriptionPaymentEvent = await req.json();
    
    console.log("Received SubscriptionPayment event:", JSON.stringify(payload, null, 2));

    // Validate required fields
    if (!payload.user || !payload.transactionHash) {
      console.error("Missing required fields");
      return new Response(
        JSON.stringify({ error: "Missing required fields: user, transactionHash" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Map tier number to tier name
    const tierNames = ["basic", "pro", "enterprise"];
    const tierName = tierNames[payload.tier] || "basic";

    // Calculate subscription end date
    const duration = payload.isYearly ? 365 : 30;
    const subscriptionEnd = new Date();
    subscriptionEnd.setDate(subscriptionEnd.getDate() + duration);

    // Check if transaction already exists (idempotency)
    const { data: existingTx } = await supabase
      .from("crypto_transactions")
      .select("id")
      .eq("tx_hash", payload.transactionHash)
      .maybeSingle();

    if (existingTx) {
      console.log("Transaction already processed:", payload.transactionHash);
      return new Response(
        JSON.stringify({ message: "Transaction already processed", id: existingTx.id }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Find user by wallet address (checking user_profiles or other tables)
    // For now, we store the wallet address and let frontend handle user linking
    
    // Insert crypto transaction record
    const { data: txData, error: txError } = await supabase
      .from("crypto_transactions")
      .insert({
        tx_hash: payload.transactionHash,
        from_address: payload.user.toLowerCase(),
        to_address: payload.receiver.toLowerCase(),
        amount: parseFloat(payload.amount) / 1e18, // Convert from wei
        chain_id: payload.chainId,
        block_number: payload.blockNumber,
        status: "confirmed",
        tx_type: "subscription",
        token_symbol: "QCX",
        token_decimals: 18,
        confirmed_at: new Date().toISOString(),
        metadata: {
          tier: tierName,
          isYearly: payload.isYearly,
          subscriptionEnd: subscriptionEnd.toISOString(),
        },
        // user_id will be linked when user connects wallet to account
        user_id: "00000000-0000-0000-0000-000000000000", // Placeholder for now
      })
      .select()
      .single();

    if (txError) {
      console.error("Error inserting crypto transaction:", txError);
      return new Response(
        JSON.stringify({ error: "Failed to record transaction", details: txError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Transaction recorded successfully:", txData.id);

    // Update or create subscriber record if we can find user
    // This would require a wallet_address field in subscribers or user_profiles
    // For now, log the successful payment for manual/future linking

    console.log(`Subscription payment processed:
      - User wallet: ${payload.user}
      - Tier: ${tierName}
      - Duration: ${payload.isYearly ? "yearly" : "monthly"}
      - Amount: ${parseFloat(payload.amount) / 1e18} QCX
      - TX: ${payload.transactionHash}
    `);

    return new Response(
      JSON.stringify({
        success: true,
        transactionId: txData.id,
        message: "Subscription payment recorded successfully",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error processing subscription payment:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
