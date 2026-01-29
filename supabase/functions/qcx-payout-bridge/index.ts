import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PayoutRequest {
  amount: number;
  method: 'crypto-eth' | 'crypto-usdc' | 'bank-sepa' | 'stripe-payout';
  walletAddress?: string;
  bankDetails?: {
    iban: string;
    bic: string;
    accountHolder: string;
  };
  invoiceDetails?: {
    companyName: string;
    taxId: string;
    address: string;
  };
}

interface ExchangeRate {
  qcx_usd: number;
  qcx_eur: number;
  qcx_huf: number;
  updated_at: string;
}

// Fee configuration by method
const PAYOUT_FEES: Record<string, number> = {
  'crypto-eth': 0.5,
  'crypto-usdc': 0.1,
  'bank-sepa': 2.0,
  'stripe-payout': 1.5,
};

const MIN_AMOUNTS: Record<string, number> = {
  'crypto-eth': 50,
  'crypto-usdc': 20,
  'bank-sepa': 100,
  'stripe-payout': 50,
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get user from auth header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const url = new URL(req.url);
    const action = url.pathname.split('/').pop();

    switch (action) {
      case 'exchange-rate': {
        // Get current QCX exchange rate
        const rate = await getCurrentExchangeRate();
        return new Response(
          JSON.stringify({ success: true, data: rate }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'balance': {
        // Get user's QCX balance
        const balance = await getUserBalance(supabase, user.id);
        return new Response(
          JSON.stringify({ success: true, data: balance }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'initiate': {
        if (req.method !== 'POST') {
          return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const body: PayoutRequest = await req.json();
        
        // Validate request
        const validation = validatePayoutRequest(body);
        if (!validation.valid) {
          return new Response(
            JSON.stringify({ error: validation.error }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Check user balance
        const balance = await getUserBalance(supabase, user.id);
        if (balance.available < body.amount) {
          return new Response(
            JSON.stringify({ error: 'Insufficient balance' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Calculate fees
        const fee = body.amount * (PAYOUT_FEES[body.method] / 100);
        const netAmount = body.amount - fee;
        const rate = await getCurrentExchangeRate();

        // Create payout record
        const payoutRecord = {
          user_id: user.id,
          amount: body.amount,
          net_amount: netAmount,
          fee,
          method: body.method,
          wallet_address: body.walletAddress || null,
          bank_details: body.bankDetails || null,
          invoice_details: body.invoiceDetails || null,
          exchange_rate: rate.qcx_usd,
          fiat_amount: netAmount * rate.qcx_usd,
          status: 'pending',
          created_at: new Date().toISOString(),
        };

        // In production, this would:
        // 1. Lock the QCX amount
        // 2. Create the payout record
        // 3. Initiate the actual transfer (crypto/bank/Stripe)
        // 4. Generate invoice if needed (NAV compatible)

        console.log(`[QCX Payout] Initiated payout for user ${user.id}:`, {
          amount: body.amount,
          method: body.method,
          netAmount,
          fiatEquivalent: payoutRecord.fiat_amount,
        });

        return new Response(
          JSON.stringify({ 
            success: true, 
            data: {
              payoutId: crypto.randomUUID(),
              ...payoutRecord,
              estimatedCompletion: getEstimatedCompletion(body.method),
            }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'generate-invoice': {
        if (req.method !== 'POST') {
          return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const body = await req.json();
        
        // Generate NAV-compatible invoice
        const invoice = await generateNAVInvoice(body, user.id);
        
        return new Response(
          JSON.stringify({ success: true, data: invoice }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'history': {
        // Get payout history
        // In production, fetch from referral_payouts table
        const mockHistory = [
          { id: '1', amount: 500, method: 'crypto-usdc', status: 'completed', date: '2024-01-15' },
          { id: '2', amount: 1000, method: 'bank-sepa', status: 'processing', date: '2024-01-10' },
        ];

        return new Response(
          JSON.stringify({ success: true, data: mockHistory }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Unknown action' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (error) {
    console.error('[QCX Payout] Error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Helper functions
async function getCurrentExchangeRate(): Promise<ExchangeRate> {
  // In production, fetch from oracle or price feed
  return {
    qcx_usd: 1.0,
    qcx_eur: 0.92,
    qcx_huf: 360,
    updated_at: new Date().toISOString(),
  };
}

async function getUserBalance(supabase: any, userId: string) {
  // In production, calculate from token holdings and staking
  return {
    available: 2450,
    locked: 1000,
    total: 3450,
  };
}

function validatePayoutRequest(body: PayoutRequest): { valid: boolean; error?: string } {
  if (!body.amount || body.amount <= 0) {
    return { valid: false, error: 'Invalid amount' };
  }

  if (!body.method || !PAYOUT_FEES[body.method]) {
    return { valid: false, error: 'Invalid payout method' };
  }

  if (body.amount < MIN_AMOUNTS[body.method]) {
    return { valid: false, error: `Minimum amount is ${MIN_AMOUNTS[body.method]} QCX` };
  }

  if (body.method.startsWith('crypto-') && !body.walletAddress) {
    return { valid: false, error: 'Wallet address required for crypto payouts' };
  }

  if (body.method === 'bank-sepa' && !body.bankDetails?.iban) {
    return { valid: false, error: 'IBAN required for bank transfer' };
  }

  return { valid: true };
}

function getEstimatedCompletion(method: string): string {
  const estimates: Record<string, string> = {
    'crypto-eth': '15 minutes',
    'crypto-usdc': '2 minutes',
    'bank-sepa': '1-3 business days',
    'stripe-payout': '2-5 business days',
  };
  return estimates[method] || 'Unknown';
}

async function generateNAVInvoice(data: any, userId: string) {
  // NAV-compatible invoice structure
  const invoice = {
    invoiceId: `INV-${Date.now()}`,
    issueDate: new Date().toISOString(),
    seller: {
      name: 'Kvantom Technologies Kft.',
      taxId: '12345678-1-42',
      address: '1234 Budapest, Példa utca 1.',
    },
    buyer: {
      name: data.companyName,
      taxId: data.taxId,
      address: data.address,
    },
    items: [
      {
        description: 'QCX Token Konverzió',
        quantity: data.amount,
        unitPrice: 1.0,
        vatRate: 27,
        netAmount: data.amount,
        vatAmount: data.amount * 0.27,
        grossAmount: data.amount * 1.27,
      },
    ],
    totals: {
      netTotal: data.amount,
      vatTotal: data.amount * 0.27,
      grossTotal: data.amount * 1.27,
    },
    paymentMethod: data.paymentMethod || 'bank_transfer',
    navCompliant: true,
  };

  console.log(`[NAV Invoice] Generated invoice ${invoice.invoiceId} for user ${userId}`);
  
  return invoice;
}
