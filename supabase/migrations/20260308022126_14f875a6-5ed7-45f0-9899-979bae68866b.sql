
-- API Usage tracking table (if not exists from previous partial migration)
CREATE TABLE IF NOT EXISTS public.api_usage_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  service text NOT NULL DEFAULT 'supabase',
  endpoint text NOT NULL,
  method text DEFAULT 'GET',
  status_code int,
  response_time_ms int,
  request_metadata jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_api_usage_logs_user_id ON public.api_usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_service ON public.api_usage_logs(service);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_created_at ON public.api_usage_logs(created_at DESC);

-- Cloudflare analytics cache table
CREATE TABLE IF NOT EXISTS public.cloudflare_analytics_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_type text NOT NULL,
  metric_data jsonb NOT NULL DEFAULT '{}',
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cf_analytics_type ON public.cloudflare_analytics_cache(metric_type);
CREATE INDEX IF NOT EXISTS idx_cf_analytics_fetched ON public.cloudflare_analytics_cache(fetched_at DESC);

-- RLS
ALTER TABLE public.api_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cloudflare_analytics_cache ENABLE ROW LEVEL SECURITY;

-- Policies (drop if exist to avoid conflicts)
DROP POLICY IF EXISTS "Users can read own usage logs" ON public.api_usage_logs;
DROP POLICY IF EXISTS "Service can insert usage logs" ON public.api_usage_logs;
DROP POLICY IF EXISTS "Admins can read cloudflare analytics" ON public.cloudflare_analytics_cache;
DROP POLICY IF EXISTS "Service manages cloudflare cache" ON public.cloudflare_analytics_cache;

CREATE POLICY "Users can read own usage logs"
  ON public.api_usage_logs FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service can insert usage logs"
  ON public.api_usage_logs FOR INSERT TO service_role
  WITH CHECK (true);

CREATE POLICY "Admins can read cloudflare analytics"
  ON public.cloudflare_analytics_cache FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service manages cloudflare cache"
  ON public.cloudflare_analytics_cache FOR ALL TO service_role
  USING (true) WITH CHECK (true);
