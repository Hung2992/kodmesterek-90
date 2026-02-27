
-- =====================================================
-- TIER-1 BANK COMPLIANCE: FINAL HARDENING
-- Audit hash chain, precomputed risk profiles,
-- concurrent MV refresh, FX/stress modeling,
-- regulatory pipeline governance
-- =====================================================

-- 1. COMPLIANCE AUDIT HASH CHAIN (tamper-evident)
ALTER TABLE public.payroll_compliance_audit
  ADD COLUMN IF NOT EXISTS record_hash text,
  ADD COLUMN IF NOT EXISTS previous_record_hash text;

CREATE OR REPLACE FUNCTION public.compute_compliance_audit_hash()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_prev_hash text;
BEGIN
  SELECT record_hash INTO v_prev_hash
  FROM payroll_compliance_audit
  ORDER BY id DESC LIMIT 1;

  NEW.previous_record_hash := v_prev_hash;
  NEW.record_hash := encode(digest(
    COALESCE(v_prev_hash, 'GENESIS') || '|' ||
    NEW.operation_type || '|' ||
    NEW.resource_type || '|' ||
    COALESCE(NEW.resource_id, '') || '|' ||
    COALESCE(NEW.risk_score::text, '0') || '|' ||
    NEW.created_at::text,
    'sha256'
  ), 'hex');

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_compliance_audit_hash
BEFORE INSERT ON public.payroll_compliance_audit
FOR EACH ROW EXECUTE FUNCTION public.compute_compliance_audit_hash();

-- 2. PRECOMPUTED RISK PROFILES (performance optimization)
CREATE TABLE IF NOT EXISTS public.payroll_risk_profiles (
  user_id uuid PRIMARY KEY,
  avg_amount numeric NOT NULL DEFAULT 0,
  stddev_amount numeric NOT NULL DEFAULT 0,
  payment_count integer NOT NULL DEFAULT 0,
  max_amount numeric NOT NULL DEFAULT 0,
  min_amount numeric NOT NULL DEFAULT 0,
  last_payment_date date,
  risk_tier text NOT NULL DEFAULT 'normal' CHECK (risk_tier IN ('low','normal','elevated','high','critical')),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_risk_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage risk profiles" ON public.payroll_risk_profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Refresh risk profiles function
CREATE OR REPLACE FUNCTION public.refresh_risk_profiles()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO payroll_risk_profiles (user_id, avg_amount, stddev_amount, payment_count, max_amount, min_amount, last_payment_date, risk_tier, updated_at)
  SELECT
    sp.user_id,
    COALESCE(AVG(sp.amount), 0),
    COALESCE(STDDEV(sp.amount), 0),
    COUNT(*),
    COALESCE(MAX(sp.amount), 0),
    COALESCE(MIN(sp.amount), 0),
    MAX(sp.payment_date),
    CASE
      WHEN STDDEV(sp.amount) > AVG(sp.amount) * 0.5 THEN 'high'
      WHEN STDDEV(sp.amount) > AVG(sp.amount) * 0.3 THEN 'elevated'
      WHEN COUNT(*) < 3 THEN 'elevated'
      ELSE 'normal'
    END,
    now()
  FROM salary_payments sp
  WHERE sp.status IN ('paid','invoiced')
  GROUP BY sp.user_id
  ON CONFLICT (user_id) DO UPDATE SET
    avg_amount = EXCLUDED.avg_amount,
    stddev_amount = EXCLUDED.stddev_amount,
    payment_count = EXCLUDED.payment_count,
    max_amount = EXCLUDED.max_amount,
    min_amount = EXCLUDED.min_amount,
    last_payment_date = EXCLUDED.last_payment_date,
    risk_tier = EXCLUDED.risk_tier,
    updated_at = now();

  INSERT INTO payroll_heartbeat_log (job_name, status) VALUES ('refresh_risk_profiles', 'ok');
END;
$$;

-- Optimized risk scoring using precomputed profiles
CREATE OR REPLACE FUNCTION public.calculate_payroll_risk_score(p_payment_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_payment record;
  v_profile record;
  v_risk numeric := 0;
BEGIN
  SELECT * INTO v_payment FROM salary_payments WHERE id = p_payment_id;
  IF v_payment IS NULL THEN RETURN 0; END IF;

  -- Use precomputed profile
  SELECT * INTO v_profile FROM payroll_risk_profiles WHERE user_id = v_payment.user_id;

  IF v_profile IS NULL OR v_profile.payment_count = 0 THEN
    v_risk := v_risk + 15; -- first payment
  ELSIF v_profile.stddev_amount > 0 THEN
    IF ABS(v_payment.amount - v_profile.avg_amount) > (2 * v_profile.stddev_amount) THEN
      v_risk := v_risk + 40;
    ELSIF ABS(v_payment.amount - v_profile.avg_amount) > v_profile.stddev_amount THEN
      v_risk := v_risk + 20;
    END IF;
  END IF;

  IF v_payment.amount > 5000000 THEN v_risk := v_risk + 25;
  ELSIF v_payment.amount > 2000000 THEN v_risk := v_risk + 10;
  END IF;

  INSERT INTO payroll_compliance_audit (operation_type, resource_type, resource_id, risk_score, metadata)
  VALUES ('RISK_ASSESSMENT', 'salary_payment', p_payment_id::text, v_risk,
    jsonb_build_object('amount', v_payment.amount,
      'profile_avg', COALESCE(v_profile.avg_amount, 0),
      'profile_stddev', COALESCE(v_profile.stddev_amount, 0),
      'profile_tier', COALESCE(v_profile.risk_tier, 'unknown')));

  RETURN LEAST(v_risk, 100);
END;
$$;

-- 3. CONCURRENT MV REFRESH + UNIQUE INDEXES
CREATE UNIQUE INDEX IF NOT EXISTS ux_mv_payroll_monthly ON public.mv_payroll_monthly_summary(period_month, currency);
CREATE UNIQUE INDEX IF NOT EXISTS ux_mv_tax_liability ON public.mv_tax_liability_summary(period_month, tax_type, currency);

-- Reporting refresh pipeline with governance
CREATE TABLE IF NOT EXISTS public.reporting_refresh_log (
  id bigserial PRIMARY KEY,
  view_name text NOT NULL,
  refresh_type text NOT NULL DEFAULT 'concurrent',
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  row_count integer,
  triggered_by text,
  status text NOT NULL DEFAULT 'running'
);
ALTER TABLE public.reporting_refresh_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read refresh log" ON public.reporting_refresh_log FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

CREATE OR REPLACE FUNCTION public.refresh_payroll_reporting_views()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_log_id bigint;
BEGIN
  -- Log start
  INSERT INTO reporting_refresh_log (view_name, triggered_by)
  VALUES ('all_payroll_views', 'system') RETURNING id INTO v_log_id;

  -- Concurrent refresh (non-blocking)
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_payroll_monthly_summary;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_tax_liability_summary;

  UPDATE reporting_refresh_log SET completed_at = now(), status = 'completed' WHERE id = v_log_id;

  INSERT INTO payroll_heartbeat_log (job_name, status) VALUES ('refresh_reporting_views', 'ok');
END;
$$;

-- 4. FX RISK + STRESS SCENARIO MODELING
CREATE TABLE IF NOT EXISTS public.treasury_fx_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  base_currency text NOT NULL,
  quote_currency text NOT NULL,
  rate numeric NOT NULL,
  rate_date date NOT NULL,
  source text DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unique_fx_rate UNIQUE (base_currency, quote_currency, rate_date)
);
ALTER TABLE public.treasury_fx_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage fx rates" ON public.treasury_fx_rates FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

CREATE TABLE IF NOT EXISTS public.treasury_stress_scenarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  fx_shock_pct numeric DEFAULT 0,
  payroll_increase_pct numeric DEFAULT 0,
  tax_increase_pct numeric DEFAULT 0,
  delay_days integer DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.treasury_stress_scenarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage stress scenarios" ON public.treasury_stress_scenarios FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Stress test function
CREATE OR REPLACE FUNCTION public.run_treasury_stress_test(
  p_period_month date,
  p_scenario_id uuid,
  p_base_currency text DEFAULT 'HUF'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_scenario record;
  v_gross numeric;
  v_tax numeric;
  v_stressed_gross numeric;
  v_stressed_tax numeric;
  v_stressed_net numeric;
BEGIN
  SELECT * INTO v_scenario FROM treasury_stress_scenarios WHERE id = p_scenario_id AND is_active;
  IF v_scenario IS NULL THEN RAISE EXCEPTION 'Scenario not found or inactive'; END IF;

  SELECT COALESCE(SUM(amount), 0) INTO v_gross
  FROM salary_payments
  WHERE date_trunc('month', payment_date) = date_trunc('month', p_period_month)
    AND currency = p_base_currency;

  SELECT COALESCE(SUM(tax_amount), 0) INTO v_tax
  FROM payroll_tax_liabilities
  WHERE period_month = p_period_month AND currency = p_base_currency;

  v_stressed_gross := v_gross * (1 + v_scenario.payroll_increase_pct / 100);
  v_stressed_tax := v_tax * (1 + v_scenario.tax_increase_pct / 100);
  v_stressed_net := v_stressed_gross - v_stressed_tax;

  -- Log compliance
  INSERT INTO payroll_compliance_audit (operation_type, resource_type, resource_id, metadata)
  VALUES ('STRESS_TEST', 'treasury', p_scenario_id::text,
    jsonb_build_object(
      'scenario', v_scenario.name,
      'base_gross', v_gross, 'stressed_gross', v_stressed_gross,
      'base_tax', v_tax, 'stressed_tax', v_stressed_tax,
      'stressed_net', v_stressed_net,
      'fx_shock', v_scenario.fx_shock_pct,
      'delay_days', v_scenario.delay_days
    ));

  RETURN jsonb_build_object(
    'scenario', v_scenario.name,
    'period', p_period_month,
    'base', jsonb_build_object('gross', v_gross, 'tax', v_tax, 'net', v_gross - v_tax),
    'stressed', jsonb_build_object('gross', v_stressed_gross, 'tax', v_stressed_tax, 'net', v_stressed_net),
    'impact', jsonb_build_object(
      'gross_delta', v_stressed_gross - v_gross,
      'tax_delta', v_stressed_tax - v_tax,
      'net_delta', v_stressed_net - (v_gross - v_tax)
    )
  );
END;
$$;

-- 5. REGULATORY REPORTING PIPELINE
CREATE TABLE IF NOT EXISTS public.regulatory_report_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_type text NOT NULL CHECK (report_type IN ('nav_monthly','ifrs_quarterly','audit_annual','tax_remittance')),
  period_month date NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','generated','reviewed','submitted','acknowledged','rejected')),
  content_hash text,
  generated_at timestamptz,
  reviewed_by uuid,
  reviewed_at timestamptz,
  submitted_at timestamptz,
  submission_reference text,
  rejection_reason text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.regulatory_report_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage regulatory reports" ON public.regulatory_report_submissions FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Report state machine
CREATE OR REPLACE FUNCTION public.enforce_report_submission_transition()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.status = 'draft' AND NEW.status NOT IN ('generated','draft') THEN
    RAISE EXCEPTION 'Invalid report transition: % → %', OLD.status, NEW.status;
  ELSIF OLD.status = 'generated' AND NEW.status NOT IN ('reviewed','draft') THEN
    RAISE EXCEPTION 'Invalid report transition: % → %', OLD.status, NEW.status;
  ELSIF OLD.status = 'reviewed' AND NEW.status NOT IN ('submitted','draft') THEN
    RAISE EXCEPTION 'Invalid report transition: % → %', OLD.status, NEW.status;
  ELSIF OLD.status = 'submitted' AND NEW.status NOT IN ('acknowledged','rejected') THEN
    RAISE EXCEPTION 'Invalid report transition: % → %', OLD.status, NEW.status;
  ELSIF OLD.status IN ('acknowledged') THEN
    RAISE EXCEPTION 'Cannot modify acknowledged report';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_report_submission_state
BEFORE UPDATE ON public.regulatory_report_submissions
FOR EACH ROW WHEN (NEW.status IS DISTINCT FROM OLD.status)
EXECUTE FUNCTION public.enforce_report_submission_transition();
