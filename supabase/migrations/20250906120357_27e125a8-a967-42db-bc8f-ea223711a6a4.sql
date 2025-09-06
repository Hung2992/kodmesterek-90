-- Fix security issue: Remove public access to personal data in qsanctum_signatures table

-- 1. Drop the overly permissive public SELECT policy
DROP POLICY IF EXISTS "Public statistics access" ON public.qsanctum_signatures;

-- 2. Create a restricted SELECT policy that prevents access to personal data
CREATE POLICY "No direct public access to signatures" 
ON public.qsanctum_signatures 
FOR SELECT 
USING (false);

-- 3. Create a secure function that provides only aggregated statistics
CREATE OR REPLACE FUNCTION public.get_qsanctum_public_stats()
RETURNS TABLE(
  total_signatures bigint,
  countries_count bigint,
  top_countries jsonb,
  recent_activity jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM qsanctum_signatures)::bigint as total_signatures,
    (SELECT COUNT(DISTINCT country) FROM qsanctum_signatures)::bigint as countries_count,
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'country', country,
          'count', signature_count
        )
      )
      FROM (
        SELECT country, COUNT(*) as signature_count
        FROM qsanctum_signatures 
        GROUP BY country 
        ORDER BY signature_count DESC 
        LIMIT 10
      ) top_countries_data
    ) as top_countries,
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'date', date_trunc('day', signed_at)::date,
          'count', signature_count
        )
      )
      FROM (
        SELECT 
          date_trunc('day', signed_at) as day,
          COUNT(*) as signature_count
        FROM qsanctum_signatures 
        WHERE signed_at >= CURRENT_DATE - INTERVAL '30 days'
        GROUP BY date_trunc('day', signed_at)
        ORDER BY day DESC
        LIMIT 30
      ) recent_data
    ) as recent_activity;
END;
$$;

-- 4. Grant execute permission to authenticated and anonymous users for the stats function
GRANT EXECUTE ON FUNCTION public.get_qsanctum_public_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_qsanctum_public_stats() TO anon;

-- 5. Create a policy that allows admins to view full data for legitimate purposes
CREATE POLICY "Admins can view signatures for moderation" 
ON public.qsanctum_signatures 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- 6. Update the existing qsanctum_stats view to use the secure function
DROP VIEW IF EXISTS public.qsanctum_stats;

CREATE VIEW public.qsanctum_stats AS
SELECT 
  stats.total_signatures,
  stats.countries_count,
  NULL::text as country,
  NULL::bigint as country_signatures
FROM public.get_qsanctum_public_stats() stats;

-- 7. Log this security fix in audit logs
INSERT INTO public.audit_logs (
  user_id,
  actor_display_name,
  action,
  resource_type,
  resource_id,
  metadata,
  success
) VALUES (
  NULL,
  'System Security Fix',
  'security_policy_update',
  'qsanctum_signatures',
  'rls_policy_restriction',
  jsonb_build_object(
    'issue', 'email_exposure_fix',
    'description', 'Restricted public access to personal data',
    'old_policy', 'Public statistics access - allowed all data',
    'new_policy', 'Aggregated statistics only via secure function'
  ),
  true
);