import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

const cacheHeaders = {
  'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=60',
  'CDN-Cache-Control': 'max-age=300',
  'Vary': 'Accept-Encoding',
}

interface CloudflareAnalyticsResponse {
  data: {
    viewer: {
      zones: Array<{
        httpRequests1dGroups: Array<{
          dimensions: { date: string }
          sum: {
            requests: number
            bytes: number
            threats: number
            pageViews: number
            cachedRequests: number
            cachedBytes: number
          }
          uniq: { uniques: number }
        }>
        firewallEventsAdaptiveGroups: Array<{
          dimensions: { action: string }
          count: number
        }>
      }>
    }
  }
}

async function fetchCloudflareAnalytics(token: string, zoneId: string, days: number = 7) {
  const endDate = new Date().toISOString().split('T')[0]
  const startDate = new Date(Date.now() - days * 86400000).toISOString().split('T')[0]

  const query = `
    query {
      viewer {
        zones(filter: { zoneTag: "${zoneId}" }) {
          httpRequests1dGroups(
            limit: ${days}
            filter: { date_geq: "${startDate}", date_leq: "${endDate}" }
            orderBy: [date_ASC]
          ) {
            dimensions { date }
            sum {
              requests
              bytes
              threats
              pageViews
              cachedRequests
              cachedBytes
            }
            uniq { uniques }
          }
          firewallEventsAdaptiveGroups(
            limit: 10
            filter: { date_geq: "${startDate}", date_leq: "${endDate}" }
            orderBy: [count_DESC]
          ) {
            dimensions { action }
            count
          }
        }
      }
    }
  `

  const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Cloudflare API error: ${res.status} - ${errText}`)
  }

  return (await res.json()) as CloudflareAnalyticsResponse
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Auth check
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Verify user is admin
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabase.auth.getUser(token)
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: isAdmin } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin',
    })

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const cfToken = Deno.env.get('CLOUDFLARE_API_TOKEN')
    const cfZoneId = Deno.env.get('CLOUDFLARE_ZONE_ID')

    if (!cfToken || !cfZoneId) {
      return new Response(JSON.stringify({ error: 'Cloudflare credentials not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { searchParams } = new URL(req.url)
    const days = parseInt(searchParams.get('days') || '7', 10)

    // Check cache first (5 min TTL)
    const { data: cached } = await supabase
      .from('cloudflare_analytics_cache')
      .select('*')
      .eq('metric_type', 'overview')
      .gte('fetched_at', new Date(Date.now() - 5 * 60000).toISOString())
      .order('fetched_at', { ascending: false })
      .limit(1)
      .single()

    if (cached) {
      return new Response(JSON.stringify(cached.metric_data), {
        headers: { ...corsHeaders, ...cacheHeaders, 'Content-Type': 'application/json', 'X-Cache': 'HIT' },
      })
    }

    // Fetch fresh data
    const analytics = await fetchCloudflareAnalytics(cfToken, cfZoneId, days)
    const zone = analytics.data.viewer.zones[0]

    const result = {
      httpRequests: zone?.httpRequests1dGroups || [],
      firewallEvents: zone?.firewallEventsAdaptiveGroups || [],
      summary: {
        totalRequests: zone?.httpRequests1dGroups?.reduce((s, d) => s + d.sum.requests, 0) || 0,
        totalThreats: zone?.httpRequests1dGroups?.reduce((s, d) => s + d.sum.threats, 0) || 0,
        totalBandwidthBytes: zone?.httpRequests1dGroups?.reduce((s, d) => s + d.sum.bytes, 0) || 0,
        totalPageViews: zone?.httpRequests1dGroups?.reduce((s, d) => s + d.sum.pageViews, 0) || 0,
        totalUniqueVisitors: zone?.httpRequests1dGroups?.reduce((s, d) => s + d.uniq.uniques, 0) || 0,
        cacheHitRatio: (() => {
          const total = zone?.httpRequests1dGroups?.reduce((s, d) => s + d.sum.requests, 0) || 0
          const cached = zone?.httpRequests1dGroups?.reduce((s, d) => s + d.sum.cachedRequests, 0) || 0
          return total > 0 ? Math.round((cached / total) * 100) : 0
        })(),
      },
      fetchedAt: new Date().toISOString(),
    }

    // Cache the result
    await supabase.from('cloudflare_analytics_cache').insert({
      metric_type: 'overview',
      metric_data: result,
      period_start: new Date(Date.now() - days * 86400000).toISOString(),
      period_end: new Date().toISOString(),
    })

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, ...cacheHeaders, 'Content-Type': 'application/json', 'X-Cache': 'MISS' },
    })
  } catch (error) {
    console.error('Cloudflare analytics error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
