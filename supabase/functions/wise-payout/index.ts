import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Environment-based URL switching
const WISE_API_URL =
  Deno.env.get("WISE_ENV") === "sandbox"
    ? "https://api.sandbox.transferwise.tech"
    : "https://api.transferwise.com";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const WISE_API_KEY = Deno.env.get("WISE_API_KEY");
    if (!WISE_API_KEY) throw new Error("WISE_API_KEY not configured");

    const WISE_PROFILE_ID = Deno.env.get("WISE_PROFILE_ID");
    if (!WISE_PROFILE_ID) throw new Error("WISE_PROFILE_ID not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Auth check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Validate user via getUser
    const supabaseAuth = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await supabaseAuth.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check admin role
    const { data: hasRole } = await supabaseAdmin.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (!hasRole) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { action, payout_id } = await req.json();

    if (action === "execute_payout") {
      // 1. Get payout request with bank account details
      const { data: payout, error: payoutErr } = await supabaseAdmin
        .from("payout_requests")
        .select("*, user_bank_accounts(*)")
        .eq("id", payout_id)
        .single();

      if (payoutErr || !payout) {
        return new Response(JSON.stringify({ error: "Payout not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (payout.status !== "approved") {
        return new Response(
          JSON.stringify({ error: "Payout must be approved first" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // CRITICAL: Double payout prevention
      if (payout.payment_reference) {
        return new Response(
          JSON.stringify({ error: "Payout already processed", reference: payout.payment_reference }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const bankAccount = payout.user_bank_accounts;
      if (!bankAccount) {
        return new Response(
          JSON.stringify({ error: "Bank account not found" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const wiseHeaders = {
        Authorization: `Bearer ${WISE_API_KEY}`,
        "Content-Type": "application/json",
      };

      // 2. Create quote
      console.log(`[Wise Payout] Creating quote for ${payout.amount} ${payout.currency}`);
      const quoteRes = await fetch(
        `${WISE_API_URL}/v3/profiles/${WISE_PROFILE_ID}/quotes`,
        {
          method: "POST",
          headers: wiseHeaders,
          body: JSON.stringify({
            sourceCurrency: payout.currency,
            targetCurrency: bankAccount.currency || payout.currency,
            sourceAmount: payout.amount,
            payOut: "BANK_TRANSFER",
          }),
        }
      );
      const quoteBody = await quoteRes.text();
      if (!quoteRes.ok) {
        console.error(`[Wise Payout] Quote failed [${quoteRes.status}]: ${quoteBody}`);
        await logPayoutEvent(supabaseAdmin, payout_id, null, null, "quote_failed", payout.amount, payout.currency, null, null, quoteBody);
        throw new Error(`Wise quote failed: ${quoteBody}`);
      }
      const quote = JSON.parse(quoteBody);
      console.log(`[Wise Payout] Quote created: ${quote.id}, rate: ${quote.rate}`);

      // 3. Recipient - reuse or create
      let recipientId = bankAccount.wise_recipient_id;

      if (!recipientId) {
        // Determine recipient type based on available data
        const recipientType = bankAccount.iban ? "iban" : "swift_code";

        const recipientRes = await fetch(`${WISE_API_URL}/v1/accounts`, {
          method: "POST",
          headers: wiseHeaders,
          body: JSON.stringify({
            currency: bankAccount.currency || payout.currency,
            type: recipientType,
            profile: Number(WISE_PROFILE_ID),
            ownedByCustomer: false,
            accountHolderName: bankAccount.account_holder_name,
            details: {
              legalType: "PRIVATE",
              ...(recipientType === "iban"
                ? { IBAN: bankAccount.iban }
                : { accountNumber: bankAccount.iban }),
              ...(bankAccount.swift_bic ? { BIC: bankAccount.swift_bic } : {}),
            },
          }),
        });
        const recipientBody = await recipientRes.text();
        if (!recipientRes.ok) {
          console.error(`[Wise Payout] Recipient failed [${recipientRes.status}]: ${recipientBody}`);
          await logPayoutEvent(supabaseAdmin, payout_id, null, quote.id, "recipient_failed", payout.amount, payout.currency, quote.rate, null, recipientBody);
          throw new Error(`Wise recipient creation failed: ${recipientBody}`);
        }
        const recipient = JSON.parse(recipientBody);
        recipientId = recipient.id;
        console.log(`[Wise Payout] Recipient created: ${recipientId}`);

        // Cache recipient ID for future reuse
        await supabaseAdmin
          .from("user_bank_accounts")
          .update({ wise_recipient_id: recipientId })
          .eq("id", bankAccount.id);
      } else {
        console.log(`[Wise Payout] Reusing cached recipient: ${recipientId}`);
      }

      // 4. Create transfer
      const customerTransactionId = crypto.randomUUID();
      const transferRes = await fetch(`${WISE_API_URL}/v1/transfers`, {
        method: "POST",
        headers: wiseHeaders,
        body: JSON.stringify({
          targetAccount: recipientId,
          quoteUuid: quote.id,
          customerTransactionId,
          details: {
            reference: `ZOLIGPT-PAYOUT-${payout_id.substring(0, 8)}`,
            transferPurpose: "verification.transfers.purpose.pay.bills",
          },
        }),
      });
      const transferBody = await transferRes.text();
      if (!transferRes.ok) {
        console.error(`[Wise Payout] Transfer failed [${transferRes.status}]: ${transferBody}`);
        await logPayoutEvent(supabaseAdmin, payout_id, null, quote.id, "transfer_failed", payout.amount, payout.currency, quote.rate, null, transferBody);
        throw new Error(`Wise transfer creation failed: ${transferBody}`);
      }
      const transfer = JSON.parse(transferBody);
      console.log(`[Wise Payout] Transfer created: ${transfer.id}`);

      // 5. Fund from balance
      const fundRes = await fetch(
        `${WISE_API_URL}/v3/profiles/${WISE_PROFILE_ID}/transfers/${transfer.id}/payments`,
        {
          method: "POST",
          headers: wiseHeaders,
          body: JSON.stringify({ type: "BALANCE" }),
        }
      );
      const fundBody = await fundRes.text();
      if (!fundRes.ok) {
        console.error(`[Wise Payout] Funding failed [${fundRes.status}]: ${fundBody}`);
        await logPayoutEvent(supabaseAdmin, payout_id, String(transfer.id), quote.id, "funding_failed", payout.amount, payout.currency, quote.rate, null, fundBody);
        throw new Error(`Wise funding failed: ${fundBody}`);
      }
      console.log(`[Wise Payout] Transfer funded from balance`);

      // 6. Mark payout as paid
      const paymentRef = `WISE-${transfer.id}`;
      await supabaseAdmin.rpc("admin_mark_payout_paid", {
        p_payout_id: payout_id,
        p_payment_reference: paymentRef,
      });

      // 7. Log success
      await logPayoutEvent(
        supabaseAdmin, payout_id, String(transfer.id), quote.id,
        "funded", payout.amount, payout.currency, quote.rate, quote.fee, null,
        String(recipientId)
      );

      console.log(`[Wise Payout] Payout ${payout_id} completed with ref ${paymentRef}`);

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            transfer_id: transfer.id,
            quote_id: quote.id,
            recipient_id: recipientId,
            payment_reference: paymentRef,
            rate: quote.rate,
            fee: quote.fee,
            status: transfer.status,
          },
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "check_status") {
      const { data: payout } = await supabaseAdmin
        .from("payout_requests")
        .select("payment_reference")
        .eq("id", payout_id)
        .single();

      if (!payout?.payment_reference?.startsWith("WISE-")) {
        return new Response(
          JSON.stringify({ error: "No Wise transfer found for this payout" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const wiseTransferId = payout.payment_reference.replace("WISE-", "");
      const statusRes = await fetch(`${WISE_API_URL}/v1/transfers/${wiseTransferId}`, {
        headers: { Authorization: `Bearer ${WISE_API_KEY}` },
      });
      const statusBody = await statusRes.text();
      if (!statusRes.ok) throw new Error(`Status check failed: ${statusBody}`);
      const transferStatus = JSON.parse(statusBody);

      return new Response(
        JSON.stringify({ success: true, data: { status: transferStatus.status, details: transferStatus } }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[Wise Payout] Error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// Audit log helper
async function logPayoutEvent(
  supabase: ReturnType<typeof createClient>,
  payoutId: string,
  wiseTransferId: string | null,
  quoteId: string | null,
  status: string,
  amount: number,
  currency: string,
  rate: number | null,
  fee: number | null,
  errorMessage: string | null,
  recipientId?: string | null,
) {
  try {
    await supabase.from("payout_logs").insert({
      payout_id: payoutId,
      wise_transfer_id: wiseTransferId,
      wise_quote_id: quoteId,
      wise_recipient_id: recipientId ?? null,
      status,
      amount,
      currency,
      rate,
      fee,
      error_message: errorMessage,
    });
  } catch (e) {
    console.error("[Wise Payout] Failed to log event:", e);
  }
}
