import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Auth check
    const authHeader = req.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const token = authHeader.replace('Bearer ', '')
    const { data: claims, error: claimsError } = await supabase.auth.getClaims(token)
    if (claimsError || !claims?.claims) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const userId = claims.claims.sub as string

    // Verify admin
    const { data: isAdmin } = await supabase.rpc('has_role', { _user_id: userId, _role: 'admin' })
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: 'Admin required' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { month_id, amount } = await req.json()
    if (!month_id || !amount || amount <= 0) {
      return new Response(JSON.stringify({ error: 'Invalid month_id or amount' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get config
    const { data: config, error: configErr } = await supabase
      .from('owner_revenue_config')
      .select('*')
      .limit(1)
      .single()
    if (configErr || !config) {
      return new Response(JSON.stringify({ error: 'Owner config not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (!config.paypal_email) {
      return new Response(JSON.stringify({ error: 'PayPal email not configured' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Verify month exists and has sufficient pending
    const { data: monthData, error: monthErr } = await supabase
      .from('owner_revenue_monthly')
      .select('*')
      .eq('id', month_id)
      .single()
    if (monthErr || !monthData) {
      return new Response(JSON.stringify({ error: 'Month not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const pending = Number(monthData.owner_share) - Number(monthData.paid_out)
    if (amount > pending) {
      return new Response(JSON.stringify({ error: `Amount exceeds pending: €${pending}` }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // PayPal Payouts API
    const paypalClientId = Deno.env.get('PAYPAL_CLIENT_ID')
    const paypalSecret = Deno.env.get('PAYPAL_SECRET_KEY')
    if (!paypalClientId || !paypalSecret) {
      return new Response(JSON.stringify({ error: 'PayPal credentials not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const paypalBaseUrl = Deno.env.get('PAYPAL_MODE') === 'live'
      ? 'https://api-m.paypal.com'
      : 'https://api-m.sandbox.paypal.com'

    // Get access token
    const tokenRes = await fetch(`${paypalBaseUrl}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${paypalClientId}:${paypalSecret}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    })
    const tokenData = await tokenRes.json()
    if (!tokenRes.ok) {
      throw new Error(`PayPal auth failed: ${JSON.stringify(tokenData)}`)
    }

    const batchId = `OWNER-${month_id.slice(0, 8)}-${Date.now()}`

    // Create payout
    const payoutRes = await fetch(`${paypalBaseUrl}/v1/payments/payouts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender_batch_header: {
          sender_batch_id: batchId,
          email_subject: 'Owner Revenue Payout',
          email_message: `Your ${config.owner_share_percentage}% revenue share payout`,
        },
        items: [{
          recipient_type: 'EMAIL',
          amount: { value: amount.toFixed(2), currency: config.payout_currency },
          receiver: config.paypal_email,
          note: `Owner share payout for ${monthData.month}`,
          sender_item_id: `OWNER-${month_id.slice(0, 8)}`,
        }],
      }),
    })
    const payoutData = await payoutRes.json()
    if (!payoutRes.ok) {
      throw new Error(`PayPal payout failed [${payoutRes.status}]: ${JSON.stringify(payoutData)}`)
    }

    const paypalPayoutId = payoutData.batch_header?.payout_batch_id || null

    // Record payout
    await supabase.from('owner_payouts').insert({
      month_id,
      amount,
      currency: config.payout_currency,
      paypal_email: config.paypal_email,
      paypal_payout_id: paypalPayoutId,
      paypal_batch_id: batchId,
      status: 'processing',
      requested_by: userId,
    })

    // Update paid_out
    await supabase
      .from('owner_revenue_monthly')
      .update({ paid_out: Number(monthData.paid_out) + amount })
      .eq('id', month_id)

    return new Response(JSON.stringify({
      success: true,
      payout_batch_id: paypalPayoutId,
      batch_id: batchId,
      amount,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Owner payout error:', error)
    const msg = error instanceof Error ? error.message : 'Unknown error'
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
