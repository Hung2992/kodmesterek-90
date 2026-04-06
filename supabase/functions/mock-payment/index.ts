import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[MOCK-PAYMENT] ${step}${details ? ` - ${JSON.stringify(details)}` : ''}`);
};

// Simulated payment state machine
type PaymentState = 'pending' | 'processing' | 'success' | 'failed' | 'refunded';

const VALID_TRANSITIONS: Record<PaymentState, PaymentState[]> = {
  pending: ['processing', 'failed'],
  processing: ['success', 'failed'],
  success: ['refunded'],
  failed: [],
  refunded: [],
};

// Mock card validation rules
function validateMockCard(cardNumber: string): { valid: boolean; failReason?: string } {
  const cleaned = cardNumber.replace(/\s/g, '');
  if (cleaned === '4242424242424242') return { valid: true };
  if (cleaned === '4000000000000002') return { valid: false, failReason: 'Card declined' };
  if (cleaned === '4000000000009995') return { valid: false, failReason: 'Insufficient funds' };
  if (cleaned === '4000000000000069') return { valid: false, failReason: 'Expired card' };
  if (cleaned.length < 13 || cleaned.length > 19) return { valid: false, failReason: 'Invalid card number' };
  return { valid: true }; // Accept all other valid-length cards
}

async function createAuditHash(data: Record<string, unknown>): Promise<string> {
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify(data)));
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 64);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    // Auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Authorization required");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !userData.user) throw new Error("Invalid token");
    
    const user = userData.user;
    logStep("User authenticated", { userId: user.id });

    const body = await req.json();
    const { action } = body;

    switch (action) {
      case 'create-payment': {
        const { amount, currency = 'HUF', method = 'card', description, cardNumber, metadata = {} } = body;

        if (!amount || amount <= 0) throw new Error("Invalid amount");
        if (!description) throw new Error("Description required");

        // Mock card validation
        let status: PaymentState = 'pending';
        let errorMessage: string | undefined;

        if (method === 'card' && cardNumber) {
          const cardCheck = validateMockCard(cardNumber);
          if (!cardCheck.valid) {
            status = 'failed';
            errorMessage = cardCheck.failReason;
          }
        }

        const idempotencyKey = `mock_${user.id}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
        const paymentIntentId = `mock_pi_${crypto.randomUUID().replace(/-/g, '').substring(0, 24)}`;

        // Simulate processing delay decision
        if (status === 'pending') {
          // 90% success, 10% random failure for realism
          const random = Math.random();
          if (random > 0.9) {
            status = 'failed';
            errorMessage = 'Payment processor timeout (simulated)';
          } else {
            status = 'success';
          }
        }

        logStep("Processing payment", { amount, currency, method, status });

        // Insert payment event
        const { data: paymentEvent, error: insertError } = await supabase
          .from('payment_events')
          .insert({
            user_id: user.id,
            event_type: 'payment.created',
            provider: 'mock',
            payment_intent_id: paymentIntentId,
            amount,
            currency,
            status,
            method,
            description,
            metadata: { ...metadata, card_last4: cardNumber ? cardNumber.slice(-4) : null },
            idempotency_key: idempotencyKey,
            error_message: errorMessage || null,
          })
          .select()
          .single();

        if (insertError) throw new Error(`DB error: ${insertError.message}`);

        // Create audit trail entry
        const auditHash = await createAuditHash({
          payment_id: paymentEvent.id,
          status,
          amount,
          currency,
          timestamp: new Date().toISOString(),
        });

        await supabase.from('payment_audit_trail').insert({
          payment_event_id: paymentEvent.id,
          user_id: user.id,
          previous_status: null,
          new_status: status,
          changed_by: user.id,
          reason: status === 'failed' ? errorMessage : 'Payment processed',
          provider: 'mock',
          amount,
          currency,
          audit_hash: auditHash,
          metadata: { action: 'create-payment', method },
        });

        logStep("Payment created", { paymentId: paymentEvent.id, status });

        return new Response(JSON.stringify({
          success: status === 'success',
          payment: {
            id: paymentEvent.id,
            payment_intent_id: paymentIntentId,
            status,
            amount,
            currency,
            error_message: errorMessage,
          },
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      case 'refund': {
        const { paymentId, reason = 'Requested by user' } = body;
        if (!paymentId) throw new Error("paymentId required");

        // Get existing payment
        const { data: existing, error: fetchError } = await supabase
          .from('payment_events')
          .select('*')
          .eq('id', paymentId)
          .eq('user_id', user.id)
          .single();

        if (fetchError || !existing) throw new Error("Payment not found");
        if (existing.status !== 'success') throw new Error(`Cannot refund payment with status: ${existing.status}`);

        // Create refund event
        const refundIntentId = `mock_re_${crypto.randomUUID().replace(/-/g, '').substring(0, 24)}`;

        const { data: refundEvent } = await supabase
          .from('payment_events')
          .insert({
            user_id: user.id,
            event_type: 'payment.refunded',
            provider: 'mock',
            payment_intent_id: refundIntentId,
            amount: existing.amount,
            currency: existing.currency,
            status: 'refunded',
            method: existing.method,
            description: `Refund: ${existing.description}`,
            metadata: { original_payment_id: paymentId, reason },
          })
          .select()
          .single();

        // Audit trail
        const auditHash = await createAuditHash({
          payment_id: paymentId,
          refund_id: refundEvent?.id,
          status: 'refunded',
          timestamp: new Date().toISOString(),
        });

        await supabase.from('payment_audit_trail').insert({
          payment_event_id: paymentId,
          user_id: user.id,
          previous_status: 'success',
          new_status: 'refunded',
          changed_by: user.id,
          reason,
          provider: 'mock',
          amount: existing.amount,
          currency: existing.currency,
          audit_hash: auditHash,
        });

        logStep("Payment refunded", { paymentId, refundId: refundEvent?.id });

        return new Response(JSON.stringify({
          success: true,
          refund: { id: refundEvent?.id, original_payment_id: paymentId, status: 'refunded' },
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      case 'list': {
        const { limit = 50, status: filterStatus } = body;
        let query = supabase
          .from('payment_events')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(limit);

        if (filterStatus) query = query.eq('status', filterStatus);

        const { data, error } = await query;
        if (error) throw new Error(error.message);

        return new Response(JSON.stringify({ payments: data }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      case 'audit': {
        const { paymentId } = body;
        let query = supabase
          .from('payment_audit_trail')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(100);

        if (paymentId) query = query.eq('payment_event_id', paymentId);

        const { data, error } = await query;
        if (error) throw new Error(error.message);

        return new Response(JSON.stringify({ audit_trail: data }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    logStep("ERROR", { message: msg });
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
