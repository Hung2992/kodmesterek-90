
-- Revoke direct API access to materialized views (they should only be queried via RPC)
REVOKE ALL ON public.mv_payroll_monthly_summary FROM anon, authenticated;
REVOKE ALL ON public.mv_tax_liability_summary FROM anon, authenticated;

-- Create secure RPC wrappers instead
CREATE OR REPLACE FUNCTION public.get_payroll_monthly_summary(p_period_month date DEFAULT NULL)
RETURNS SETOF public.mv_payroll_monthly_summary
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Admin only
  IF NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin')) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  IF p_period_month IS NOT NULL THEN
    RETURN QUERY SELECT * FROM mv_payroll_monthly_summary WHERE period_month = p_period_month;
  ELSE
    RETURN QUERY SELECT * FROM mv_payroll_monthly_summary ORDER BY period_month DESC LIMIT 12;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_tax_liability_summary(p_period_month date DEFAULT NULL)
RETURNS SETOF public.mv_tax_liability_summary
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin')) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  IF p_period_month IS NOT NULL THEN
    RETURN QUERY SELECT * FROM mv_tax_liability_summary WHERE period_month = p_period_month;
  ELSE
    RETURN QUERY SELECT * FROM mv_tax_liability_summary ORDER BY period_month DESC;
  END IF;
END;
$$;

-- Refresh function for cron
CREATE OR REPLACE FUNCTION public.refresh_payroll_reporting_views()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW mv_payroll_monthly_summary;
  REFRESH MATERIALIZED VIEW mv_tax_liability_summary;

  INSERT INTO payroll_heartbeat_log (job_name, status)
  VALUES ('refresh_reporting_views', 'ok');
END;
$$;
