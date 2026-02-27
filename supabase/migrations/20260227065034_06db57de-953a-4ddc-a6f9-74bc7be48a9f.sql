
-- =============================================================
-- FINTECH PAYROLL CORE: ULTIMATE BANKING GRADE
-- True Double-Entry + State Machine + Tax Engine + Atomic Period Close
-- =============================================================

-- 1️⃣ TRUE DOUBLE-ENTRY TRANSACTION ENGINE
CREATE TABLE IF NOT EXISTS public.payroll_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  description text NOT NULL,
  reference_type text NOT NULL,
  reference_id uuid NOT NULL,
  period_month date NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','posted','reversed')),
  posted_at timestamptz,
  posted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_transactions FORCE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can view transactions" ON public.payroll_transactions
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Service role can write transactions" ON public.payroll_transactions
  FOR INSERT TO service_role WITH CHECK (true);

-- Add transaction_id FK to ledger entries
ALTER TABLE public.payroll_ledger_entries
  ADD COLUMN IF NOT EXISTS transaction_id uuid REFERENCES payroll_transactions(id),
  ADD COLUMN IF NOT EXISTS entry_side text CHECK (entry_side IN ('DEBIT','CREDIT'));

-- Balance check trigger: debit MUST equal credit per transaction
CREATE OR REPLACE FUNCTION public.verify_transaction_balance()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_debit_sum NUMERIC;
  v_credit_sum NUMERIC;
BEGIN
  IF NEW.status = 'posted' AND (OLD.status IS NULL OR OLD.status = 'pending') THEN
    SELECT
      COALESCE(SUM(CASE WHEN entry_side = 'DEBIT' THEN amount ELSE 0 END), 0),
      COALESCE(SUM(CASE WHEN entry_side = 'CREDIT' THEN amount ELSE 0 END), 0)
    INTO v_debit_sum, v_credit_sum
    FROM payroll_ledger_entries
    WHERE transaction_id = NEW.id;

    IF v_debit_sum <> v_credit_sum THEN
      RAISE EXCEPTION 'Transaction % is unbalanced: DEBIT=% CREDIT=%', NEW.id, v_debit_sum, v_credit_sum;
    END IF;

    IF v_debit_sum = 0 THEN
      RAISE EXCEPTION 'Transaction % has no ledger entries', NEW.id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_verify_balance
  BEFORE UPDATE ON payroll_transactions
  FOR EACH ROW EXECUTE FUNCTION verify_transaction_balance();

REVOKE ALL ON FUNCTION public.verify_transaction_balance() FROM PUBLIC;

-- Immutable posted transactions
CREATE OR REPLACE FUNCTION public.protect_posted_transaction()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' AND OLD.status = 'posted' THEN
    RAISE EXCEPTION 'Cannot delete posted transaction';
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'posted' THEN
    IF NEW.status = 'reversed' THEN RETURN NEW; END IF;
    RAISE EXCEPTION 'Cannot modify posted transaction. Only reversal allowed.';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;
CREATE TRIGGER trg_protect_posted_tx
  BEFORE UPDATE OR DELETE ON payroll_transactions
  FOR EACH ROW EXECUTE FUNCTION protect_posted_transaction();

REVOKE ALL ON FUNCTION public.protect_posted_transaction() FROM PUBLIC;

-- 2️⃣ SALARY PAYMENT STATE MACHINE
-- Add valid states
ALTER TABLE salary_payments DROP CONSTRAINT IF EXISTS salary_payments_status_check;
ALTER TABLE salary_payments ADD CONSTRAINT salary_payments_status_check
  CHECK (status IN ('calculated','approved','scheduled','pending','invoiced','paid','failed','reversed'));

-- Update existing 'pending' default
ALTER TABLE salary_payments ALTER COLUMN status SET DEFAULT 'calculated';

-- State transition enforcement trigger
CREATE OR REPLACE FUNCTION public.enforce_payment_state_transition()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_valid BOOLEAN := false;
BEGIN
  -- Define valid state transitions
  v_valid := CASE
    WHEN OLD.status = 'calculated' AND NEW.status IN ('approved','failed') THEN true
    WHEN OLD.status = 'approved' AND NEW.status IN ('scheduled','pending','failed') THEN true
    WHEN OLD.status = 'scheduled' AND NEW.status IN ('pending','failed') THEN true
    WHEN OLD.status = 'pending' AND NEW.status IN ('invoiced','failed') THEN true
    WHEN OLD.status = 'invoiced' AND NEW.status IN ('paid','failed') THEN true
    WHEN OLD.status = 'paid' AND NEW.status = 'reversed' THEN true
    WHEN OLD.status = 'failed' AND NEW.status IN ('calculated','reversed') THEN true
    ELSE false
  END;

  IF NOT v_valid THEN
    RAISE EXCEPTION 'Invalid state transition: % → %', OLD.status, NEW.status;
  END IF;

  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_payment_state_machine
  BEFORE UPDATE OF status ON salary_payments
  FOR EACH ROW EXECUTE FUNCTION enforce_payment_state_transition();

REVOKE ALL ON FUNCTION public.enforce_payment_state_transition() FROM PUBLIC;

-- 3️⃣ TAX CALCULATION ENGINE
CREATE OR REPLACE FUNCTION public.calculate_payroll_taxes(
  p_user_id UUID,
  p_gross_amount NUMERIC,
  p_currency TEXT,
  p_country_code TEXT DEFAULT 'HU'
)
RETURNS TABLE(tax_type TEXT, tax_name TEXT, rate NUMERIC, tax_amount NUMERIC)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ptr.tax_type,
    ptr.name,
    ptr.rate,
    ROUND(p_gross_amount * ptr.rate, 2) AS tax_amount
  FROM payroll_tax_rules ptr
  WHERE ptr.country_code = p_country_code
    AND ptr.is_active = true
    AND ptr.effective_from <= CURRENT_DATE
    AND (ptr.effective_until IS NULL OR ptr.effective_until >= CURRENT_DATE)
    AND ptr.applies_to = 'gross'
  ORDER BY ptr.tax_type;
END;
$$;

REVOKE ALL ON FUNCTION public.calculate_payroll_taxes(UUID, NUMERIC, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calculate_payroll_taxes(UUID, NUMERIC, TEXT, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.calculate_payroll_taxes(UUID, NUMERIC, TEXT, TEXT) TO authenticated;

-- 4️⃣ ATOMIC PERIOD CLOSE (with explicit table lock)
CREATE OR REPLACE FUNCTION public.close_payroll_period(p_month DATE, p_notes TEXT DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_month_start DATE;
  v_caller UUID;
  v_pending_count INTEGER;
  v_snapshot jsonb;
BEGIN
  v_caller := auth.uid();
  IF v_caller IS NOT NULL AND NOT public.has_role(v_caller, 'super_admin') THEN
    RAISE EXCEPTION 'Only super_admin can close payroll periods';
  END IF;

  v_month_start := date_trunc('month', p_month)::date;

  IF EXISTS (SELECT 1 FROM payroll_period_closures WHERE period_month = v_month_start) THEN
    RAISE EXCEPTION 'Period % is already closed', v_month_start;
  END IF;

  -- ATOMIC: Lock salary_payments to prevent concurrent inserts during close
  LOCK TABLE salary_payments IN EXCLUSIVE MODE;

  SELECT COUNT(*) INTO v_pending_count
  FROM salary_payments
  WHERE payment_date >= v_month_start
    AND payment_date < (v_month_start + interval '1 month')::date
    AND status NOT IN ('invoiced','paid','reversed');

  IF v_pending_count > 0 THEN
    RAISE EXCEPTION 'Cannot close period %: % unfinalized payments remain', v_month_start, v_pending_count;
  END IF;

  SELECT jsonb_build_object(
    'total_invoiced', COALESCE(SUM(total_amount), 0),
    'invoice_count', COUNT(*),
    'currencies', jsonb_agg(DISTINCT currency),
    'ledger_debit_total', (SELECT COALESCE(SUM(amount),0) FROM payroll_ledger_entries WHERE period_month = v_month_start AND entry_side = 'DEBIT'),
    'ledger_credit_total', (SELECT COALESCE(SUM(amount),0) FROM payroll_ledger_entries WHERE period_month = v_month_start AND entry_side = 'CREDIT')
  ) INTO v_snapshot
  FROM salary_invoices WHERE month = v_month_start;

  INSERT INTO payroll_period_closures (period_month, closed_by, notes, balance_snapshot)
  VALUES (v_month_start, COALESCE(v_caller, '00000000-0000-0000-0000-000000000000'::uuid), p_notes, v_snapshot);

  INSERT INTO payroll_events (event_type, payload, actor_id)
  VALUES ('PERIOD_CLOSED', jsonb_build_object('month', v_month_start, 'snapshot', v_snapshot), v_caller);
END;
$$;

-- 5️⃣ PAYROLL HEALTH METRICS
CREATE TABLE IF NOT EXISTS public.payroll_health_metrics (
  id bigserial PRIMARY KEY,
  metric_name text NOT NULL,
  metric_value numeric NOT NULL,
  metadata jsonb,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_health_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_health_metrics FORCE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can view health metrics" ON public.payroll_health_metrics
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Service role can write health metrics" ON public.payroll_health_metrics
  FOR INSERT TO service_role WITH CHECK (true);

-- 6️⃣ UPGRADE process_daily_salaries WITH true double-entry + state machine + health metrics
CREATE OR REPLACE FUNCTION public.process_daily_salaries()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today DATE := CURRENT_DATE;
  v_month DATE := date_trunc('month', v_today)::date;
  v_count INTEGER;
  v_lock_acquired BOOLEAN;
  v_result jsonb;
  v_tx_id uuid;
  v_payment RECORD;
BEGIN
  v_lock_acquired := pg_try_advisory_lock(987654321);
  IF NOT v_lock_acquired THEN
    v_result := jsonb_build_object('status','skipped','reason','already running','date',v_today);
    INSERT INTO payroll_job_logs(result) VALUES (v_result);
    RETURN v_result;
  END IF;

  BEGIN
    -- PERIOD CLOSE CHECK
    IF EXISTS (SELECT 1 FROM payroll_period_closures WHERE period_month = v_month) THEN
      PERFORM pg_advisory_unlock(987654321);
      v_result := jsonb_build_object('status','skipped','reason','period closed','date',v_today,'month',v_month);
      INSERT INTO payroll_job_logs(result) VALUES (v_result);
      RETURN v_result;
    END IF;

    -- Set-based salary payment creation (status = 'calculated' per state machine)
    INSERT INTO salary_payments (user_id, salary_config_id, payment_date, amount, currency, status)
    SELECT ur.user_id, sc.id, v_today, sc.daily_amount, sc.currency, 'calculated'
    FROM salary_configs sc
    JOIN user_roles ur ON ur.role::text = sc.role
    WHERE sc.is_active = true
      AND sc.effective_from <= v_today
      AND (sc.effective_until IS NULL OR sc.effective_until >= v_today)
    ON CONFLICT (user_id, payment_date) DO NOTHING;

    GET DIAGNOSTICS v_count = ROW_COUNT;

    -- Create double-entry transactions for each new payment
    FOR v_payment IN
      SELECT sp.id, sp.user_id, sp.amount, sp.currency
      FROM salary_payments sp
      WHERE sp.payment_date = v_today AND sp.status = 'calculated'
        AND NOT EXISTS (
          SELECT 1 FROM payroll_ledger_entries ple
          WHERE ple.reference_type = 'salary_payment' AND ple.reference_id = sp.id
        )
    LOOP
      -- Create transaction
      v_tx_id := gen_random_uuid();
      INSERT INTO payroll_transactions (id, description, reference_type, reference_id, period_month, status)
      VALUES (v_tx_id, 'Daily salary accrual ' || v_today, 'salary_payment', v_payment.id, v_month, 'pending');

      -- DEBIT: Salary Expense
      INSERT INTO payroll_ledger_entries (user_id, entry_type, entry_side, debit_account, credit_account, amount, currency, reference_type, reference_id, description, period_month, transaction_id)
      VALUES (v_payment.user_id, 'ACCRUAL', 'DEBIT', '6200-SALARY-EXPENSE', '2300-SALARY-PAYABLE', v_payment.amount, v_payment.currency, 'salary_payment', v_payment.id, 'Salary expense ' || v_today, v_month, v_tx_id);

      -- CREDIT: Salary Payable
      INSERT INTO payroll_ledger_entries (user_id, entry_type, entry_side, debit_account, credit_account, amount, currency, reference_type, reference_id, description, period_month, transaction_id)
      VALUES (v_payment.user_id, 'ACCRUAL', 'CREDIT', '6200-SALARY-EXPENSE', '2300-SALARY-PAYABLE', v_payment.amount, v_payment.currency, 'salary_payment', v_payment.id, 'Salary payable ' || v_today, v_month, v_tx_id);

      -- Post transaction (triggers balance verification)
      UPDATE payroll_transactions SET status = 'posted', posted_at = now() WHERE id = v_tx_id;
    END LOOP;

    -- Auto-approve calculated payments
    UPDATE salary_payments SET status = 'approved'
    WHERE payment_date = v_today AND status = 'calculated';

    UPDATE salary_payments SET status = 'pending'
    WHERE payment_date = v_today AND status = 'approved';

    -- Health metrics
    INSERT INTO payroll_health_metrics (metric_name, metric_value, metadata)
    VALUES ('daily_payments_created', v_count, jsonb_build_object('date', v_today));

    -- Emit event
    INSERT INTO payroll_events (event_type, payload, actor_id)
    VALUES ('PAYROLL_CALCULATED', jsonb_build_object('date', v_today, 'count', v_count), NULL);

    PERFORM pg_advisory_unlock(987654321);

    v_result := jsonb_build_object('status','success','date',v_today,'payments_created',v_count);
    INSERT INTO payroll_job_logs(result) VALUES (v_result);
    RETURN v_result;

  EXCEPTION WHEN others THEN
    PERFORM pg_advisory_unlock(987654321);
    v_result := jsonb_build_object('status','error','date',v_today,'error',SQLERRM);
    INSERT INTO payroll_job_logs(result) VALUES (v_result);
    INSERT INTO payroll_health_metrics (metric_name, metric_value, metadata)
    VALUES ('daily_processing_error', 1, jsonb_build_object('date', v_today, 'error', SQLERRM));
    RAISE;
  END;
END;
$$;

-- 7️⃣ UPGRADE generate_salary_invoice WITH double-entry transaction
CREATE OR REPLACE FUNCTION public.generate_salary_invoice(p_user_id UUID, p_month DATE)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_month_start DATE;
  v_month_end DATE;
  v_total NUMERIC;
  v_currency TEXT;
  v_currency_count INTEGER;
  v_invoice_id UUID;
  v_invoice_number TEXT;
  v_seq BIGINT;
  v_caller UUID;
  v_lock_key BIGINT;
  v_tx_id UUID;
BEGIN
  v_caller := auth.uid();
  IF v_caller IS NOT NULL THEN
    IF v_caller <> p_user_id AND NOT public.has_role(v_caller, 'super_admin') THEN
      RAISE EXCEPTION 'Permission denied';
    END IF;
  END IF;

  v_month_start := date_trunc('month', p_month)::date;
  v_month_end := (date_trunc('month', p_month) + interval '1 month' - interval '1 day')::date;

  IF EXISTS (SELECT 1 FROM payroll_period_closures WHERE period_month = v_month_start) THEN
    RAISE EXCEPTION 'Payroll period % is closed.', v_month_start;
  END IF;

  v_lock_key := abs(hashtext(p_user_id::text || v_month_start::text));
  PERFORM pg_advisory_xact_lock(v_lock_key);

  SELECT id INTO v_invoice_id FROM salary_invoices WHERE user_id = p_user_id AND month = v_month_start;
  IF FOUND THEN RETURN v_invoice_id; END IF;

  SELECT COUNT(DISTINCT currency) INTO v_currency_count
  FROM salary_payments
  WHERE user_id = p_user_id AND payment_date BETWEEN v_month_start AND v_month_end AND status = 'pending';

  IF v_currency_count > 1 THEN
    RAISE EXCEPTION 'Mixed currencies in month % for user %.', v_month_start, p_user_id;
  END IF;

  SELECT COALESCE(SUM(amount), 0), MAX(currency)
  INTO v_total, v_currency
  FROM salary_payments
  WHERE user_id = p_user_id AND payment_date BETWEEN v_month_start AND v_month_end AND status = 'pending';

  IF v_currency IS NULL THEN
    RAISE EXCEPTION 'Currency missing for user % in month %', p_user_id, v_month_start;
  END IF;
  IF v_total = 0 THEN
    RAISE EXCEPTION 'No pending payments for user % in month %', p_user_id, v_month_start;
  END IF;

  v_seq := nextval('salary_invoice_seq');
  v_invoice_number := 'SAL-' || to_char(v_month_start, 'YYYYMM') || '-' || lpad(v_seq::text, 4, '0');
  v_invoice_id := gen_random_uuid();

  INSERT INTO salary_invoices (id, user_id, month, total_amount, currency, invoice_number, status)
  VALUES (v_invoice_id, p_user_id, v_month_start, v_total, v_currency, v_invoice_number, 'issued');

  UPDATE salary_payments SET status = 'invoiced', invoice_id = v_invoice_id
  WHERE user_id = p_user_id AND payment_date BETWEEN v_month_start AND v_month_end AND status = 'pending';

  -- Double-entry transaction for invoice
  v_tx_id := gen_random_uuid();
  INSERT INTO payroll_transactions (id, description, reference_type, reference_id, period_month, status)
  VALUES (v_tx_id, 'Invoice ' || v_invoice_number, 'salary_invoice', v_invoice_id, v_month_start, 'pending');

  INSERT INTO payroll_ledger_entries (user_id, entry_type, entry_side, debit_account, credit_account, amount, currency, reference_type, reference_id, description, period_month, transaction_id)
  VALUES (p_user_id, 'PAYMENT', 'DEBIT', '2300-SALARY-PAYABLE', '1000-BANK-OTP', v_total, v_currency, 'salary_invoice', v_invoice_id, 'Invoice ' || v_invoice_number || ' debit', v_month_start, v_tx_id);

  INSERT INTO payroll_ledger_entries (user_id, entry_type, entry_side, debit_account, credit_account, amount, currency, reference_type, reference_id, description, period_month, transaction_id)
  VALUES (p_user_id, 'PAYMENT', 'CREDIT', '2300-SALARY-PAYABLE', '1000-BANK-OTP', v_total, v_currency, 'salary_invoice', v_invoice_id, 'Invoice ' || v_invoice_number || ' credit', v_month_start, v_tx_id);

  UPDATE payroll_transactions SET status = 'posted', posted_at = now(), posted_by = v_caller WHERE id = v_tx_id;

  INSERT INTO payroll_events (event_type, user_id, reference_type, reference_id, payload, actor_id)
  VALUES ('INVOICE_ISSUED', p_user_id, 'salary_invoice', v_invoice_id,
    jsonb_build_object('invoice_number', v_invoice_number, 'amount', v_total, 'currency', v_currency, 'transaction_id', v_tx_id),
    v_caller);

  RETURN v_invoice_id;
END;
$$;

-- Re-apply permissions
REVOKE ALL ON FUNCTION public.process_daily_salaries() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_daily_salaries() TO service_role;
REVOKE ALL ON FUNCTION public.generate_salary_invoice(UUID, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_salary_invoice(UUID, DATE) TO service_role;
GRANT EXECUTE ON FUNCTION public.generate_salary_invoice(UUID, DATE) TO authenticated;
REVOKE ALL ON FUNCTION public.close_payroll_period(DATE, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.close_payroll_period(DATE, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.close_payroll_period(DATE, TEXT) TO authenticated;
