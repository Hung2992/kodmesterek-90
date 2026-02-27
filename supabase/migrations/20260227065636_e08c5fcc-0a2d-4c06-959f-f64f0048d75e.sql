
-- =====================================================
-- ULTIMATE FINTECH COMPLIANCE LAYER
-- Tax settlement lifecycle, approval rule engine,
-- compliance audit log, heartbeat append-only, risk scoring,
-- regulatory reporting views
-- =====================================================

-- 1. HEARTBEAT APPEND-ONLY LOG (replace update pattern)
CREATE TABLE IF NOT EXISTS public.payroll_heartbeat_log (
  id bigserial PRIMARY KEY,
  job_name text NOT NULL,
  status text NOT NULL DEFAULT 'ok',
  execution_ms integer,
  records_processed integer,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_heartbeat_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read heartbeat log" ON public.payroll_heartbeat_log FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Immutability
CREATE OR REPLACE FUNCTION public.prevent_heartbeat_log_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'Heartbeat log is append-only'; END;
$$;
CREATE TRIGGER trg_immutable_heartbeat_log
BEFORE UPDATE OR DELETE ON public.payroll_heartbeat_log
FOR EACH ROW EXECUTE FUNCTION public.prevent_heartbeat_log_mutation();

-- 2. TAX SETTLEMENT LIFECYCLE
CREATE TABLE IF NOT EXISTS public.payroll_tax_settlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  liability_id uuid NOT NULL REFERENCES public.payroll_tax_liabilities(id),
  tax_type text NOT NULL,
  amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'HUF',
  period_month date NOT NULL,
  status text NOT NULL DEFAULT 'accrued' CHECK (status IN ('accrued','clearing','submitted','settled','failed')),
  clearing_account_code text DEFAULT '2410-TAX-CLEARING',
  government_reference text,
  submitted_at timestamptz,
  settled_at timestamptz,
  settlement_reference text,
  transaction_id uuid REFERENCES public.payroll_transactions(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_tax_settlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage tax settlements" ON public.payroll_tax_settlements FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

CREATE INDEX idx_tax_settlements_status ON public.payroll_tax_settlements(status);
CREATE INDEX idx_tax_settlements_period ON public.payroll_tax_settlements(period_month);

-- Tax settlement state machine
CREATE OR REPLACE FUNCTION public.enforce_tax_settlement_transition()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.status = 'accrued' AND NEW.status NOT IN ('clearing','failed') THEN
    RAISE EXCEPTION 'Invalid tax settlement transition: % → %', OLD.status, NEW.status;
  ELSIF OLD.status = 'clearing' AND NEW.status NOT IN ('submitted','failed') THEN
    RAISE EXCEPTION 'Invalid tax settlement transition: % → %', OLD.status, NEW.status;
  ELSIF OLD.status = 'submitted' AND NEW.status NOT IN ('settled','failed') THEN
    RAISE EXCEPTION 'Invalid tax settlement transition: % → %', OLD.status, NEW.status;
  ELSIF OLD.status IN ('settled','failed') THEN
    RAISE EXCEPTION 'Cannot transition from terminal state: %', OLD.status;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_tax_settlement_state
BEFORE UPDATE ON public.payroll_tax_settlements
FOR EACH ROW WHEN (NEW.status IS DISTINCT FROM OLD.status)
EXECUTE FUNCTION public.enforce_tax_settlement_transition();

-- 3. APPROVAL RULE ENGINE
CREATE TABLE IF NOT EXISTS public.payroll_approval_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  min_amount numeric DEFAULT 0,
  max_amount numeric,
  currency text DEFAULT 'HUF',
  required_stages text[] NOT NULL DEFAULT ARRAY['hr'],
  min_approvals integer NOT NULL DEFAULT 1,
  risk_threshold numeric DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  priority integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_approval_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage approval rules" ON public.payroll_approval_rules FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Update approval trigger to use rule engine
CREATE OR REPLACE FUNCTION public.enforce_approval_workflow()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_rule record;
  v_approved_stages text[];
  v_approved_count integer;
BEGIN
  IF NEW.status = 'approved' AND OLD.status = 'calculated' THEN
    -- Find matching approval rule
    SELECT * INTO v_rule
    FROM payroll_approval_rules
    WHERE is_active = true
      AND NEW.amount >= min_amount
      AND (max_amount IS NULL OR NEW.amount <= max_amount)
    ORDER BY priority ASC
    LIMIT 1;

    IF v_rule IS NULL THEN
      -- Default: require at least 1 approval
      SELECT COUNT(*) INTO v_approved_count
      FROM payroll_approvals
      WHERE payment_id = NEW.id AND status = 'approved';
      IF v_approved_count < 1 THEN
        RAISE EXCEPTION 'Payment requires at least one approval';
      END IF;
    ELSE
      -- Check all required stages
      SELECT array_agg(DISTINCT approval_stage) INTO v_approved_stages
      FROM payroll_approvals
      WHERE payment_id = NEW.id AND status = 'approved';

      IF v_approved_stages IS NULL OR
         NOT (v_rule.required_stages <@ v_approved_stages) THEN
        RAISE EXCEPTION 'Payment requires approvals from: %. Got: %',
          v_rule.required_stages, COALESCE(v_approved_stages, ARRAY[]::text[]);
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- 4. COMPLIANCE AUDIT LOG
CREATE TABLE IF NOT EXISTS public.payroll_compliance_audit (
  id bigserial PRIMARY KEY,
  actor_id uuid,
  operation_type text NOT NULL,
  resource_type text NOT NULL,
  resource_id text,
  risk_score numeric DEFAULT 0,
  ip_address inet,
  user_agent text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_compliance_audit ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read compliance audit" ON public.payroll_compliance_audit FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Immutability
CREATE OR REPLACE FUNCTION public.prevent_compliance_audit_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'Compliance audit log is immutable'; END;
$$;
CREATE TRIGGER trg_immutable_compliance_audit
BEFORE UPDATE OR DELETE ON public.payroll_compliance_audit
FOR EACH ROW EXECUTE FUNCTION public.prevent_compliance_audit_mutation();

-- 5. RUNTIME FINANCIAL RISK SCORING
CREATE OR REPLACE FUNCTION public.calculate_payroll_risk_score(p_payment_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_payment record;
  v_risk numeric := 0;
  v_avg_amount numeric;
  v_stddev numeric;
BEGIN
  SELECT * INTO v_payment FROM salary_payments WHERE id = p_payment_id;
  IF v_payment IS NULL THEN RETURN 0; END IF;

  -- Historical deviation check
  SELECT AVG(amount), STDDEV(amount) INTO v_avg_amount, v_stddev
  FROM salary_payments
  WHERE user_id = v_payment.user_id
    AND status IN ('paid','invoiced')
    AND id != p_payment_id;

  -- Amount anomaly (>2 std devs)
  IF v_stddev IS NOT NULL AND v_stddev > 0 THEN
    IF ABS(v_payment.amount - v_avg_amount) > (2 * v_stddev) THEN
      v_risk := v_risk + 40;
    ELSIF ABS(v_payment.amount - v_avg_amount) > v_stddev THEN
      v_risk := v_risk + 20;
    END IF;
  END IF;

  -- First payment for user
  IF v_avg_amount IS NULL THEN
    v_risk := v_risk + 15;
  END IF;

  -- High amount threshold (>5M HUF)
  IF v_payment.amount > 5000000 THEN
    v_risk := v_risk + 25;
  ELSIF v_payment.amount > 2000000 THEN
    v_risk := v_risk + 10;
  END IF;

  -- Log compliance audit
  INSERT INTO payroll_compliance_audit (
    operation_type, resource_type, resource_id, risk_score, metadata
  ) VALUES (
    'RISK_ASSESSMENT', 'salary_payment', p_payment_id::text, v_risk,
    jsonb_build_object('amount', v_payment.amount, 'avg', v_avg_amount, 'stddev', v_stddev)
  );

  RETURN LEAST(v_risk, 100);
END;
$$;

-- 6. REGULATORY REPORTING MATERIALIZED VIEWS
CREATE MATERIALIZED VIEW IF NOT EXISTS public.mv_payroll_monthly_summary AS
SELECT
  date_trunc('month', sp.payment_date)::date AS period_month,
  sp.currency,
  COUNT(DISTINCT sp.user_id) AS employee_count,
  COUNT(*) AS payment_count,
  SUM(sp.amount) AS total_gross,
  COALESCE(SUM(tl.tax_amount), 0) AS total_tax,
  SUM(sp.amount) - COALESCE(SUM(tl.tax_amount), 0) AS total_net,
  COUNT(DISTINCT CASE WHEN sp.status = 'paid' THEN sp.id END) AS paid_count,
  COUNT(DISTINCT CASE WHEN sp.status = 'failed' THEN sp.id END) AS failed_count
FROM salary_payments sp
LEFT JOIN payroll_tax_liabilities tl ON tl.user_id = sp.user_id
  AND tl.period_month = date_trunc('month', sp.payment_date)::date
WHERE sp.status IN ('paid','invoiced','failed')
GROUP BY 1, 2
WITH NO DATA;

CREATE MATERIALIZED VIEW IF NOT EXISTS public.mv_tax_liability_summary AS
SELECT
  tl.period_month,
  tl.tax_type,
  tl.currency,
  COUNT(*) AS liability_count,
  SUM(tl.tax_amount) AS total_amount,
  SUM(CASE WHEN tl.posted THEN tl.tax_amount ELSE 0 END) AS posted_amount,
  SUM(CASE WHEN ts.status = 'settled' THEN ts.amount ELSE 0 END) AS settled_amount,
  SUM(tl.tax_amount) - COALESCE(SUM(CASE WHEN ts.status = 'settled' THEN ts.amount ELSE 0 END), 0) AS outstanding_amount
FROM payroll_tax_liabilities tl
LEFT JOIN payroll_tax_settlements ts ON ts.liability_id = tl.id
GROUP BY 1, 2, 3
WITH NO DATA;

-- 7. TREASURY FORECAST ENHANCEMENT
ALTER TABLE public.treasury_payroll_forecast
  ADD COLUMN IF NOT EXISTS settlement_risk_factor numeric DEFAULT 1.0,
  ADD COLUMN IF NOT EXISTS payment_velocity_days integer DEFAULT 3,
  ADD COLUMN IF NOT EXISTS liquidity_buffer numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS adjusted_net numeric GENERATED ALWAYS AS (total_net * settlement_risk_factor + liquidity_buffer) STORED;

-- Enhanced forecast function
CREATE OR REPLACE FUNCTION public.generate_treasury_forecast_v2(
  p_period_month date,
  p_currency text DEFAULT 'HUF',
  p_risk_factor numeric DEFAULT 1.05,
  p_velocity_days integer DEFAULT 3,
  p_buffer_pct numeric DEFAULT 0.10
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_gross numeric;
  v_tax numeric;
  v_net numeric;
  v_buffer numeric;
  v_forecast_id uuid;
BEGIN
  SELECT COALESCE(SUM(amount), 0) INTO v_gross
  FROM salary_payments
  WHERE date_trunc('month', payment_date) = date_trunc('month', p_period_month)
    AND currency = p_currency;

  SELECT COALESCE(SUM(tax_amount), 0) INTO v_tax
  FROM payroll_tax_liabilities
  WHERE period_month = p_period_month AND currency = p_currency;

  v_net := v_gross - v_tax;
  v_buffer := v_net * p_buffer_pct;

  INSERT INTO treasury_payroll_forecast (
    forecast_date, period_month, total_gross, total_tax, total_net,
    currency, status, settlement_risk_factor, payment_velocity_days, liquidity_buffer
  ) VALUES (
    now()::date, p_period_month, v_gross, v_tax, v_net,
    p_currency, 'projected', p_risk_factor, p_velocity_days, v_buffer
  ) RETURNING id INTO v_forecast_id;

  -- Log compliance
  INSERT INTO payroll_compliance_audit (operation_type, resource_type, resource_id, metadata)
  VALUES ('TREASURY_FORECAST', 'forecast', v_forecast_id::text,
    jsonb_build_object('gross', v_gross, 'tax', v_tax, 'net', v_net, 'buffer', v_buffer));

  RETURN v_forecast_id;
END;
$$;
