
-- RUM metrics table for real user monitoring data
CREATE TABLE public.rum_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  user_agent TEXT,
  ip_country TEXT,
  ip_city TEXT,
  isp_name TEXT,
  asn TEXT,
  connection_type TEXT,
  page_url TEXT,
  ttfb_ms NUMERIC,
  fcp_ms NUMERIC,
  lcp_ms NUMERIC,
  cls NUMERIC,
  dns_ms NUMERIC,
  tcp_ms NUMERIC,
  tls_ms NUMERIC,
  request_ms NUMERIC,
  response_ms NUMERIC,
  dom_interactive_ms NUMERIC,
  dom_complete_ms NUMERIC,
  total_latency_ms NUMERIC,
  cache_hit BOOLEAN DEFAULT false,
  edge_location TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Index for fast ISP/ASN queries
CREATE INDEX idx_rum_metrics_asn ON public.rum_metrics(asn);
CREATE INDEX idx_rum_metrics_isp ON public.rum_metrics(isp_name);
CREATE INDEX idx_rum_metrics_created ON public.rum_metrics(created_at DESC);
CREATE INDEX idx_rum_metrics_country ON public.rum_metrics(ip_country);

-- Cloudflare analytics cache (if not exists already)
CREATE TABLE IF NOT EXISTS public.cloudflare_analytics_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  metric_type TEXT NOT NULL,
  metric_data JSONB NOT NULL,
  period_start TIMESTAMP WITH TIME ZONE,
  period_end TIMESTAMP WITH TIME ZONE,
  fetched_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cf_cache_type ON public.cloudflare_analytics_cache(metric_type, fetched_at DESC);

-- RLS: rum_metrics is insert-only for anon (public), select for admin
ALTER TABLE public.rum_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cloudflare_analytics_cache ENABLE ROW LEVEL SECURITY;

-- Anyone can insert RUM data (anonymous beacon)
CREATE POLICY "Anyone can insert rum metrics"
  ON public.rum_metrics FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only admins can read RUM data
CREATE POLICY "Admins can read rum metrics"
  ON public.rum_metrics FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Only admins can read CF cache
CREATE POLICY "Admins can read cf cache"
  ON public.cloudflare_analytics_cache FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Service role can insert CF cache (edge function)
CREATE POLICY "Service can insert cf cache"
  ON public.cloudflare_analytics_cache FOR INSERT
  TO authenticated
  WITH CHECK (true);
