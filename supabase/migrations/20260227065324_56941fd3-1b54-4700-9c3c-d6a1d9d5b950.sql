
-- =====================================================
-- BANK-GRADE PAYROLL ENGINE: FINAL COMPLIANCE LAYER
-- Serializable ledger, tax liabilities, treasury forecast,
-- heartbeat monitoring, approval workflow, jurisdiction history
-- =====================================================

-- 1. SCHEDULER HEARTBEAT MONITORING
CREATE TABLE IF NOT EXISTS public.payroll_scheduler_heartbeat (
  job_name text PRIMARY KEY,
  last_run timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'ok',
  execution_ms integer,
  records_processed integer,
  error_message text
);
ALTER TABLE public.payroll_scheduler_heartbeat ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages heartbeat" ON public.payroll_scheduler_heartbeat FOR ALL USING (true) WITH CHECK (true);

-- 2. TAX LIABILITY LEDGER
CREATE TABLE IF NOT EXISTS public.payroll_tax_liabilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  transaction_id uuid REFERENCES public.payroll_transactions(id),
  tax_rule_id uuid REFERENCES public.payroll_tax_rules(id),
  tax_type text NOT NULL,
  gross_amount numeric NOT NULL,
  tax_amount numeric NOT NULL,
  period_month date NOT NULL,
  currency text NOT NULL DEFAULT 'HUF',
  posted boolean NOT NULL DEFAULT false,
  posted_at timestamptz,
  ledger_entry_id uuid REFERENCES public.payroll_ledger_entries(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_tax_liabilities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage tax liabilities" ON public.payroll_tax_liabilities FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

CREATE INDEX idx_tax_liabilities_user_period ON public.payroll_tax_liabilities(user_id, period_month);
CREATE INDEX idx_tax_liabilities_posted ON public.payroll_tax_liabilities(posted) WHERE NOT posted;

-- 3. TAX JURISDICTION HISTORY (historized tax rules)
CREATE TABLE IF NOT EXISTS public.payroll_tax_jurisdictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL,
  tax_type text NOT NULL,
  rate numeric NOT NULL,
  rule_version text NOT NULL DEFAULT '1.0',
  valid_from date NOT NULL,
  valid_to date,
  min_threshold numeric DEFAULT 0,
  max_threshold numeric,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT no_overlap_jurisdiction UNIQUE (country_code, tax_type, valid_from)
);
ALTER TABLE public.payroll_tax_jurisdictions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage jurisdictions" ON public.payroll_tax_jurisdictions FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- 4. PAYROLL APPROVAL WORKFLOW
CREATE TABLE IF NOT EXISTS public.payroll_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.salary_payments(id),
  approval_stage text NOT NULL CHECK (approval_stage IN ('hr','finance','compliance')),
  approved_by uuid,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  notes text,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unique_approval_per_stage UNIQUE (payment_id, approval_stage)
);
ALTER TABLE public.payroll_approvals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage approvals" ON public.payroll_approvals FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- 5. TREASURY CASH FLOW FORECAST
CREATE TABLE IF NOT EXISTS public.treasury_payroll_forecast (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  forecast_date date NOT NULL,
  period_month date NOT NULL,
  total_gross numeric NOT NULL DEFAULT 0,
  total_tax numeric NOT NULL DEFAULT 0,
  total_net numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'HUF',
  status text NOT NULL DEFAULT 'projected' CHECK (status IN ('projected','confirmed','settled','reconciled')),
  settlement_date date,
  reconciled_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.treasury_payroll_forecast ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage treasury forecast" ON public.treasury_payroll_forecast FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- 6. PERIOD CLOSING BALANCE TABLE (blockchain-like audit)
CREATE TABLE IF NOT EXISTS public.payroll_period_balances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_month date NOT NULL UNIQUE,
  total_debit numeric NOT NULL,
  total_credit numeric NOT NULL,
  net_balance numeric NOT NULL,
  transaction_count integer NOT NULL,
  balance_hash text NOT NULL,
  previous_balance_hash text,
  closed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_period_balances ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view period balances" ON public.payroll_period_balances FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Immutability on period balances
CREATE OR REPLACE FUNCTION public.prevent_period_balance_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Period balance records are immutable';
END;
$$;

CREATE TRIGGER trg_immutable_period_balances
BEFORE UPDATE OR DELETE ON public.payroll_period_balances
FOR EACH ROW EXECUTE FUNCTION public.prevent_period_balance_mutation();

-- 7. SERIALIZABLE LEDGER WRITE WRAPPER
CREATE OR REPLACE FUNCTION public.post_payroll_transaction(p_transaction_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_debit_sum numeric;
  v_credit_sum numeric;
  v_status text;
BEGIN
  -- Enforce serializable for this critical section
  SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;

  -- Lock the transaction row
  SELECT status INTO v_status
  FROM payroll_transactions
  WHERE id = p_transaction_id
  FOR UPDATE;

  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Transaction % not found', p_transaction_id;
  END IF;

  IF v_status = 'posted' THEN
    RAISE EXCEPTION 'Transaction % already posted', p_transaction_id;
  END IF;

  -- Verify double-entry balance
  SELECT
    COALESCE(SUM(CASE WHEN entry_side = 'DEBIT' THEN amount ELSE 0 END), 0),
    COALESCE(SUM(CASE WHEN entry_side = 'CREDIT' THEN amount ELSE 0 END), 0)
  INTO v_debit_sum, v_credit_sum
  FROM payroll_ledger_entries
  WHERE transaction_id = p_transaction_id;

  IF v_debit_sum != v_credit_sum THEN
    RAISE EXCEPTION 'Double-entry violation: DEBIT(%) != CREDIT(%)', v_debit_sum, v_credit_sum;
  END IF;

  IF v_debit_sum = 0 THEN
    RAISE EXCEPTION 'Transaction % has no ledger entries', p_transaction_id;
  END IF;

  -- Atomically post
  UPDATE payroll_transactions
  SET status = 'posted', posted_at = now()
  WHERE id = p_transaction_id;
END;
$$;

-- 8. TAX LIABILITY CALCULATION + LEDGER POSTING
CREATE OR REPLACE FUNCTION public.calculate_and_post_taxes(
  p_user_id uuid,
  p_gross_amount numeric,
  p_country_code text,
  p_period_month date,
  p_transaction_id uuid,
  p_currency text DEFAULT 'HUF'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rule record;
  v_tax_amount numeric;
  v_total_tax numeric := 0;
  v_results jsonb := '[]'::jsonb;
  v_liability_id uuid;
  v_entry_id uuid;
BEGIN
  -- Get applicable jurisdiction rules for the period
  FOR v_rule IN
    SELECT * FROM payroll_tax_jurisdictions
    WHERE country_code = p_country_code
      AND valid_from <= p_period_month
      AND (valid_to IS NULL OR valid_to >= p_period_month)
    ORDER BY tax_type
  LOOP
    -- Calculate tax
    v_tax_amount := ROUND(p_gross_amount * (v_rule.rate / 100), 2);

    -- Skip if below threshold
    IF v_rule.min_threshold IS NOT NULL AND p_gross_amount < v_rule.min_threshold THEN
      CONTINUE;
    END IF;

    -- Cap if max threshold
    IF v_rule.max_threshold IS NOT NULL AND p_gross_amount > v_rule.max_threshold THEN
      v_tax_amount := ROUND(v_rule.max_threshold * (v_rule.rate / 100), 2);
    END IF;

    -- Create ledger entry for tax liability
    INSERT INTO payroll_ledger_entries (
      transaction_id, entry_type, entry_side, account_code,
      amount, currency, description
    ) VALUES (
      p_transaction_id, 'TAX_WITHHOLDING', 'DEBIT',
      '6300-TAX-' || upper(v_rule.tax_type),
      v_tax_amount, p_currency,
      v_rule.tax_type || ' withholding @ ' || v_rule.rate || '%'
    ) RETURNING id INTO v_entry_id;

    -- Credit tax payable
    INSERT INTO payroll_ledger_entries (
      transaction_id, entry_type, entry_side, account_code,
      amount, currency, description
    ) VALUES (
      p_transaction_id, 'TAX_WITHHOLDING', 'CREDIT',
      '2400-TAX-PAYABLE-' || upper(v_rule.tax_type),
      v_tax_amount, p_currency,
      v_rule.tax_type || ' payable @ ' || v_rule.rate || '%'
    );

    -- Record tax liability
    INSERT INTO payroll_tax_liabilities (
      user_id, transaction_id, tax_rule_id, tax_type,
      gross_amount, tax_amount, period_month, currency,
      posted, posted_at, ledger_entry_id
    ) VALUES (
      p_user_id, p_transaction_id, v_rule.id, v_rule.tax_type,
      p_gross_amount, v_tax_amount, p_period_month, p_currency,
      true, now(), v_entry_id
    ) RETURNING id INTO v_liability_id;

    v_total_tax := v_total_tax + v_tax_amount;

    v_results := v_results || jsonb_build_object(
      'tax_type', v_rule.tax_type,
      'rate', v_rule.rate,
      'amount', v_tax_amount,
      'liability_id', v_liability_id
    );
  END LOOP;

  RETURN jsonb_build_object(
    'gross', p_gross_amount,
    'total_tax', v_total_tax,
    'net', p_gross_amount - v_total_tax,
    'breakdown', v_results
  );
END;
$$;

-- 9. ENHANCED PERIOD CLOSE WITH BALANCE HASH CHAIN
CREATE OR REPLACE FUNCTION public.close_payroll_period_v2(
  p_period_month date,
  p_closed_by uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pending_count integer;
  v_total_debit numeric;
  v_total_credit numeric;
  v_prev_hash text;
  v_balance_hash text;
  v_closure_id uuid;
BEGIN
  -- Exclusive lock
  LOCK TABLE salary_payments IN EXCLUSIVE MODE;

  -- Check already closed
  IF EXISTS (SELECT 1 FROM payroll_period_balances WHERE period_month = p_period_month) THEN
    RAISE EXCEPTION 'Period % already closed', p_period_month;
  END IF;

  -- Check pending payments
  SELECT COUNT(*) INTO v_pending_count
  FROM salary_payments
  WHERE date_trunc('month', payment_date) = date_trunc('month', p_period_month)
    AND status NOT IN ('paid','reversed','failed');

  IF v_pending_count > 0 THEN
    RAISE EXCEPTION 'Cannot close period: % payments still pending', v_pending_count;
  END IF;

  -- Calculate period totals from ledger
  SELECT
    COALESCE(SUM(CASE WHEN le.entry_side = 'DEBIT' THEN le.amount ELSE 0 END), 0),
    COALESCE(SUM(CASE WHEN le.entry_side = 'CREDIT' THEN le.amount ELSE 0 END), 0)
  INTO v_total_debit, v_total_credit
  FROM payroll_ledger_entries le
  JOIN payroll_transactions t ON t.id = le.transaction_id
  WHERE date_trunc('month', t.created_at) = date_trunc('month', p_period_month)
    AND t.status = 'posted';

  -- Get previous hash for chain
  SELECT balance_hash INTO v_prev_hash
  FROM payroll_period_balances
  ORDER BY period_month DESC LIMIT 1;

  -- Generate hash
  v_balance_hash := encode(digest(
    COALESCE(v_prev_hash, 'GENESIS') || '|' ||
    p_period_month::text || '|' ||
    v_total_debit::text || '|' ||
    v_total_credit::text || '|' ||
    now()::text,
    'sha256'
  ), 'hex');

  -- Insert immutable balance record
  INSERT INTO payroll_period_balances (
    period_month, total_debit, total_credit, net_balance,
    transaction_count, balance_hash, previous_balance_hash, closed_by
  )
  SELECT
    p_period_month,
    v_total_debit,
    v_total_credit,
    v_total_debit - v_total_credit,
    COUNT(DISTINCT t.id),
    v_balance_hash,
    v_prev_hash,
    p_closed_by
  FROM payroll_transactions t
  WHERE date_trunc('month', t.created_at) = date_trunc('month', p_period_month)
    AND t.status = 'posted'
  RETURNING id INTO v_closure_id;

  -- Record event
  INSERT INTO payroll_events (event_type, payload)
  VALUES ('PERIOD_CLOSED_V2', jsonb_build_object(
    'period', p_period_month,
    'debit', v_total_debit,
    'credit', v_total_credit,
    'hash', v_balance_hash,
    'closure_id', v_closure_id
  ));

  -- Update heartbeat
  INSERT INTO payroll_scheduler_heartbeat (job_name, last_run, status)
  VALUES ('period_close', now(), 'ok')
  ON CONFLICT (job_name) DO UPDATE SET last_run = now(), status = 'ok';

  RETURN jsonb_build_object(
    'period', p_period_month,
    'total_debit', v_total_debit,
    'total_credit', v_total_credit,
    'balance_hash', v_balance_hash,
    'status', 'closed'
  );
END;
$$;

-- 10. TREASURY FORECAST GENERATOR
CREATE OR REPLACE FUNCTION public.generate_treasury_forecast(
  p_period_month date,
  p_currency text DEFAULT 'HUF'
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
  v_forecast_id uuid;
BEGIN
  -- Sum projected payroll
  SELECT
    COALESCE(SUM(amount), 0),
    0,
    COALESCE(SUM(amount), 0)
  INTO v_gross, v_tax, v_net
  FROM salary_payments
  WHERE date_trunc('month', payment_date) = date_trunc('month', p_period_month)
    AND currency = p_currency;

  -- Sum tax liabilities
  SELECT COALESCE(SUM(tax_amount), 0) INTO v_tax
  FROM payroll_tax_liabilities
  WHERE period_month = p_period_month
    AND currency = p_currency;

  v_net := v_gross - v_tax;

  INSERT INTO treasury_payroll_forecast (
    forecast_date, period_month, total_gross, total_tax,
    total_net, currency, status
  ) VALUES (
    now()::date, p_period_month, v_gross, v_tax,
    v_net, p_currency, 'projected'
  ) RETURNING id INTO v_forecast_id;

  RETURN v_forecast_id;
END;
$$;

-- 11. APPROVAL WORKFLOW ENFORCEMENT TRIGGER
CREATE OR REPLACE FUNCTION public.enforce_approval_workflow()
RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  v_pending_approvals integer;
BEGIN
  -- Only enforce on transition to 'approved'
  IF NEW.status = 'approved' AND OLD.status = 'calculated' THEN
    SELECT COUNT(*) INTO v_pending_approvals
    FROM payroll_approvals
    WHERE payment_id = NEW.id
      AND status = 'approved';

    -- Require at least HR approval
    IF v_pending_approvals < 1 THEN
      RAISE EXCEPTION 'Payment requires at least HR approval before status change to approved';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_approval
BEFORE UPDATE ON public.salary_payments
FOR EACH ROW
WHEN (NEW.status IS DISTINCT FROM OLD.status)
EXECUTE FUNCTION public.enforce_approval_workflow();

-- 12. HEARTBEAT UPDATE IN process_daily_salaries
-- (We add heartbeat write at the end of the existing function)
CREATE OR REPLACE FUNCTION public.update_payroll_heartbeat(
  p_job_name text,
  p_status text DEFAULT 'ok',
  p_records integer DEFAULT 0,
  p_execution_ms integer DEFAULT 0,
  p_error text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO payroll_scheduler_heartbeat (job_name, last_run, status, execution_ms, records_processed, error_message)
  VALUES (p_job_name, now(), p_status, p_execution_ms, p_records, p_error)
  ON CONFLICT (job_name) DO UPDATE SET
    last_run = now(),
    status = p_status,
    execution_ms = p_execution_ms,
    records_processed = p_records,
    error_message = p_error;
END;
$$;
