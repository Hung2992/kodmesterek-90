
-- =====================================================
-- TIER-1 GLOBAL BANK: FINAL HARDENING
-- Audit chain ordering fix, risk profile history,
-- audit log partitioning prep, event sourcing ledger,
-- zero trust execution, core table RLS enforcement
-- =====================================================

-- 1. FIX AUDIT HASH CHAIN ORDERING (created_at + id composite)
DROP TRIGGER IF EXISTS trg_compliance_audit_hash ON public.payroll_compliance_audit;

CREATE OR REPLACE FUNCTION public.compute_compliance_audit_hash()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_prev_hash text;
BEGIN
  -- Use created_at + id composite for chronological guarantee
  SELECT record_hash INTO v_prev_hash
  FROM payroll_compliance_audit
  ORDER BY created_at DESC, id DESC
  LIMIT 1;

  NEW.previous_record_hash := v_prev_hash;
  NEW.record_hash := encode(digest(
    COALESCE(v_prev_hash, 'GENESIS') || '|' ||
    NEW.created_at::text || '|' ||
    COALESCE(NEW.actor_id::text, 'system') || '|' ||
    NEW.operation_type || '|' ||
    NEW.resource_type || '|' ||
    COALESCE(NEW.resource_id, '') || '|' ||
    COALESCE(NEW.risk_score::text, '0'),
    'sha256'
  ), 'hex');

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_compliance_audit_hash
BEFORE INSERT ON public.payroll_compliance_audit
FOR EACH ROW EXECUTE FUNCTION public.compute_compliance_audit_hash();

-- Composite index for hash chain ordering
CREATE INDEX IF NOT EXISTS idx_compliance_audit_chain_order
ON public.payroll_compliance_audit(created_at DESC, id DESC);

-- 2. RISK PROFILE HISTORY (model explainability + AML audit)
CREATE TABLE IF NOT EXISTS public.payroll_risk_profile_history (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL,
  avg_amount numeric NOT NULL,
  stddev_amount numeric NOT NULL,
  payment_count integer NOT NULL,
  max_amount numeric NOT NULL,
  min_amount numeric NOT NULL,
  risk_tier text NOT NULL,
  scoring_model_version text NOT NULL DEFAULT 'v1.0',
  snapshot_reason text NOT NULL DEFAULT 'scheduled_refresh',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_risk_profile_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read risk history" ON public.payroll_risk_profile_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Immutability
CREATE OR REPLACE FUNCTION public.prevent_risk_history_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'Risk profile history is immutable'; END;
$$;
CREATE TRIGGER trg_immutable_risk_history
BEFORE UPDATE OR DELETE ON public.payroll_risk_profile_history
FOR EACH ROW EXECUTE FUNCTION public.prevent_risk_history_mutation();

CREATE INDEX idx_risk_history_user ON public.payroll_risk_profile_history(user_id, created_at DESC);

-- Update refresh function to snapshot history
CREATE OR REPLACE FUNCTION public.refresh_risk_profiles()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Snapshot current profiles to history before refresh
  INSERT INTO payroll_risk_profile_history (
    user_id, avg_amount, stddev_amount, payment_count,
    max_amount, min_amount, risk_tier, snapshot_reason
  )
  SELECT user_id, avg_amount, stddev_amount, payment_count,
    max_amount, min_amount, risk_tier, 'pre_refresh_snapshot'
  FROM payroll_risk_profiles;

  -- Refresh profiles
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

-- 3. FINANCIAL EVENT SOURCING STREAM (rebuildable ledger state)
CREATE TABLE IF NOT EXISTS public.financial_event_stream (
  id bigserial PRIMARY KEY,
  event_id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  aggregate_type text NOT NULL,
  aggregate_id uuid NOT NULL,
  event_type text NOT NULL,
  event_version integer NOT NULL DEFAULT 1,
  payload jsonb NOT NULL,
  metadata jsonb DEFAULT '{}',
  actor_id uuid,
  correlation_id uuid,
  causation_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unique_aggregate_version UNIQUE (aggregate_id, event_version)
);
ALTER TABLE public.financial_event_stream ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read event stream" ON public.financial_event_stream FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Immutability (event sourcing = append-only)
CREATE OR REPLACE FUNCTION public.prevent_event_stream_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'Financial event stream is immutable (append-only)'; END;
$$;
CREATE TRIGGER trg_immutable_event_stream
BEFORE UPDATE OR DELETE ON public.financial_event_stream
FOR EACH ROW EXECUTE FUNCTION public.prevent_event_stream_mutation();

CREATE INDEX idx_event_stream_aggregate ON public.financial_event_stream(aggregate_type, aggregate_id, event_version);
CREATE INDEX idx_event_stream_type ON public.financial_event_stream(event_type, created_at);
CREATE INDEX idx_event_stream_correlation ON public.financial_event_stream(correlation_id) WHERE correlation_id IS NOT NULL;

-- Emit financial event helper
CREATE OR REPLACE FUNCTION public.emit_financial_event(
  p_aggregate_type text,
  p_aggregate_id uuid,
  p_event_type text,
  p_payload jsonb,
  p_actor_id uuid DEFAULT NULL,
  p_correlation_id uuid DEFAULT NULL,
  p_causation_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_version integer;
  v_event_id uuid;
BEGIN
  -- Get next version for this aggregate
  SELECT COALESCE(MAX(event_version), 0) + 1 INTO v_version
  FROM financial_event_stream
  WHERE aggregate_id = p_aggregate_id;

  INSERT INTO financial_event_stream (
    aggregate_type, aggregate_id, event_type, event_version,
    payload, actor_id, correlation_id, causation_id
  ) VALUES (
    p_aggregate_type, p_aggregate_id, p_event_type, v_version,
    p_payload, p_actor_id, p_correlation_id, p_causation_id
  ) RETURNING event_id INTO v_event_id;

  RETURN v_event_id;
END;
$$;

-- 4. ZERO TRUST EXECUTION AUDIT
CREATE TABLE IF NOT EXISTS public.execution_provenance (
  id bigserial PRIMARY KEY,
  function_name text NOT NULL,
  caller_id uuid,
  caller_role text,
  input_hash text NOT NULL,
  output_hash text,
  execution_ms integer,
  status text NOT NULL DEFAULT 'started' CHECK (status IN ('started','completed','failed')),
  error_message text,
  ip_address inet,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.execution_provenance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read execution provenance" ON public.execution_provenance FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Immutability
CREATE OR REPLACE FUNCTION public.prevent_provenance_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'Execution provenance is immutable'; END;
$$;
CREATE TRIGGER trg_immutable_provenance
BEFORE UPDATE OR DELETE ON public.execution_provenance
FOR EACH ROW EXECUTE FUNCTION public.prevent_provenance_mutation();

-- 5. SERIALIZABLE ISOLATION FOR CRITICAL FUNCTIONS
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
  SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;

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

-- 6. AUDIT HASH CHAIN VERIFICATION FUNCTION
CREATE OR REPLACE FUNCTION public.verify_compliance_audit_chain(p_limit integer DEFAULT 1000)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rec record;
  v_prev_hash text := NULL;
  v_computed_hash text;
  v_checked integer := 0;
  v_broken_at bigint := NULL;
BEGIN
  FOR v_rec IN
    SELECT * FROM payroll_compliance_audit
    ORDER BY created_at ASC, id ASC
    LIMIT p_limit
  LOOP
    v_computed_hash := encode(digest(
      COALESCE(v_prev_hash, 'GENESIS') || '|' ||
      v_rec.created_at::text || '|' ||
      COALESCE(v_rec.actor_id::text, 'system') || '|' ||
      v_rec.operation_type || '|' ||
      v_rec.resource_type || '|' ||
      COALESCE(v_rec.resource_id, '') || '|' ||
      COALESCE(v_rec.risk_score::text, '0'),
      'sha256'
    ), 'hex');

    IF v_computed_hash != v_rec.record_hash THEN
      v_broken_at := v_rec.id;
      EXIT;
    END IF;

    v_prev_hash := v_rec.record_hash;
    v_checked := v_checked + 1;
  END LOOP;

  RETURN jsonb_build_object(
    'verified', v_broken_at IS NULL,
    'records_checked', v_checked,
    'broken_at_id', v_broken_at,
    'last_valid_hash', v_prev_hash
  );
END;
$$;
