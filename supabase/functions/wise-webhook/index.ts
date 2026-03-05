import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const payload = await req.json();
    console.log("[Wise Webhook] Received event:", JSON.stringify(payload));

    // Wise sends: { resource: "transfers", event: "transfers#state-change", data: { id, status, ... } }
    const { event, data } = payload;

    if (event !== "transfers#state-change" || !data?.resource?.id) {
      console.log("[Wise Webhook] Ignoring non-transfer event:", event);
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const wiseTransferId = String(data.resource.id);
    const newStatus = data.current_state;
    const paymentRef = `WISE-${wiseTransferId}`;

    console.log(`[Wise Webhook] Transfer ${wiseTransferId} → ${newStatus}`);

    // Find matching payout
    const { data: payout, error: findErr } = await supabase
      .from("payout_requests")
      .select("id, status")
      .eq("payment_reference", paymentRef)
      .maybeSingle();

    if (findErr || !payout) {
      console.log(`[Wise Webhook] No matching payout for ref ${paymentRef}`);
      return new Response(JSON.stringify({ ok: true, matched: false }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Log the webhook event
    await supabase.from("payout_logs").insert({
      payout_id: payout.id,
      wise_transfer_id: wiseTransferId,
      status: `webhook_${newStatus}`,
      metadata: payload,
    });

    // Map Wise statuses to meaningful actions
    // outgoing_payment_sent = money left Wise
    // funds_converted = currency converted
    // bounced_back = failed delivery
    // cancelled = cancelled
    if (newStatus === "bounced_back" || newStatus === "cancelled") {
      console.log(`[Wise Webhook] Transfer ${wiseTransferId} failed/cancelled: ${newStatus}`);
      // Could trigger admin notification or auto-rollback here
    }

    return new Response(
      JSON.stringify({ ok: true, payout_id: payout.id, wise_status: newStatus }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[Wise Webhook] Error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
