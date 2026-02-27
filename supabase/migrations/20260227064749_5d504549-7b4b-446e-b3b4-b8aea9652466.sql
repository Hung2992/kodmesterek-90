
-- =============================================================
-- FINTECH PAYROLL CORE: 9.8 → 10/10
-- Ledger + Period Close + Event Sourcing + Tax + Status History
-- =============================================================

-- 1️⃣ PAYROLL PERIOD CLOSE LOCKING
CREATE TABLE IF NOT EXISTS public.payroll_period_closures (
  period_month date PRIMARY KEY,
  closed_at timestamptz NOT NULL DEFAULT now(),
  closed_by uuid NOT NULL,
  notes text,
  balance_snapshot jsonb
);
ALTER TABLE public.payroll_period_closures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_period_closures FORCE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can view period closures"
  ON public.payroll_period_closures FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Only service_role can insert period closures"
  ON public.payroll_period_closures FOR INSERT TO service_role
  WITH CHECK (true);

-- Immutable: no update/delete on closed periods
CREATE OR REPLACE FUNCTION public.protect_period_closure()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'Payroll period closures are immutable. Cannot % period %.', TG_OP, OLD.period_month;
  RETURN NULL;
END;
$$;
CREATE TRIGGER trg_immutable_period_closure
  BEFORE UPDATE OR DELETE ON payroll_period_closures
  FOR EACH ROW EXECUTE FUNCTION protect_period_closure();

-- 2️⃣ PAYROLL LEDGER ENTRIES (double-entry accrual)
CREATE TABLE IF NOT EXISTS public.payroll_ledger_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  entry_type text NOT NULL CHECK (entry_type IN ('ACCRUAL','PAYMENT','TAX','WITHHOLDING','REVERSAL')),
  debit_account text NOT NULL,
  credit_account text NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'HUF',
  reference_type text NOT NULL,
  reference_id uuid NOT NULL,
  description text,
  period_month date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_ledger_entries FORCE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can view ledger" ON public.payroll_ledger_entries
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Users can view own ledger" ON public.payroll_ledger_entries
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Only service_role can write ledger" ON public.payroll_ledger_entries
  FOR INSERT TO service_role WITH CHECK (true);

-- Immutable ledger entries
CREATE OR REPLACE FUNCTION public.protect_ledger_entry()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'Payroll ledger entries are immutable. Cannot % entry.', TG_OP;
  RETURN NULL;
END;
$$;
CREATE TRIGGER trg_immutable_ledger
  BEFORE UPDATE OR DELETE ON payroll_ledger_entries
  FOR EACH ROW EXECUTE FUNCTION protect_ledger_entry();

CREATE INDEX idx_payroll_ledger_user_period ON payroll_ledger_entries(user_id, period_month);
CREATE INDEX idx_payroll_ledger_ref ON payroll_ledger_entries(reference_type, reference_id);

-- 3️⃣ INVOICE STATUS HISTORY (CDC pattern - append only)
CREATE TABLE IF NOT EXISTS public.invoice_status_history (
  id bigserial PRIMARY KEY,
  invoice_id uuid NOT NULL REFERENCES salary_invoices(id),
  old_status text,
  new_status text NOT NULL,
  changed_by uuid,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.invoice_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_status_history FORCE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can view status history" ON public.invoice_status_history
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Service role can insert status history" ON public.invoice_status_history
  FOR INSERT TO service_role WITH CHECK (true);

-- Immutable
CREATE OR REPLACE FUNCTION public.protect_status_history()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'Invoice status history is immutable.';
  RETURN NULL;
END;
$$;
CREATE TRIGGER trg_immutable_status_history
  BEFORE UPDATE OR DELETE ON invoice_status_history
  FOR EACH ROW EXECUTE FUNCTION protect_status_history();

-- Auto-log invoice status changes
CREATE OR REPLACE FUNCTION public.log_invoice_status_change()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO invoice_status_history(invoice_id, old_status, new_status, changed_by)
    VALUES (NEW.id, OLD.status, NEW.status, auth.uid());
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_log_invoice_status
  AFTER UPDATE ON salary_invoices
  FOR EACH ROW EXECUTE FUNCTION log_invoice_status_change();

-- 4️⃣ PAYROLL EVENT STREAM (event sourcing)
CREATE TABLE IF NOT EXISTS public.payroll_events (
  id bigserial PRIMARY KEY,
  event_type text NOT NULL CHECK (event_type IN (
    'PAYROLL_CALCULATED','PAYROLL_APPROVED','PAYROLL_PAID',
    'INVOICE_ISSUED','INVOICE_PAID','INVOICE_CANCELLED',
    'PERIOD_CLOSED','CONFIG_CHANGED','LEDGER_ENTRY_CREATED'
  )),
  user_id uuid,
  reference_type text,
  reference_id uuid,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  actor_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_events FORCE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can view payroll events" ON public.payroll_events
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Service role can insert payroll events" ON public.payroll_events
  FOR INSERT TO service_role WITH CHECK (true);

-- Immutable event stream
CREATE TRIGGER trg_immutable_payroll_events
  BEFORE UPDATE OR DELETE ON payroll_events
  FOR EACH ROW EXECUTE FUNCTION protect_ledger_entry(); -- reuse immutability function

CREATE INDEX idx_payroll_events_type ON payroll_events(event_type, created_at);
CREATE INDEX idx_payroll_events_user ON payroll_events(user_id, created_at);

-- 5️⃣ TAX RULES ENGINE
CREATE TABLE IF NOT EXISTS public.payroll_tax_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL DEFAULT 'HU',
  tax_type text NOT NULL CHECK (tax_type IN ('income_tax','social_contribution','health_insurance','pension','other')),
  name text NOT NULL,
  rate numeric(6,4) NOT NULL CHECK (rate >= 0 AND rate <= 1),
  applies_to text NOT NULL DEFAULT 'gross' CHECK (applies_to IN ('gross','net','custom')),
  effective_from date NOT NULL,
  effective_until date,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll_tax_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_tax_rules FORCE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can manage tax rules" ON public.payroll_tax_rules
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

-- 6️⃣ FIX: payroll_job_logs INSERT policy
CREATE POLICY "Service role can write logs"
  ON public.payroll_job_logs FOR INSERT TO service_role
  WITH CHECK (true);

-- 7️⃣ UPGRADE process_daily_salaries WITH period close check + ledger + events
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
BEGIN
  -- Advisory lock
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

    -- Set-based salary payment creation
    INSERT INTO salary_payments (user_id, salary_config_id, payment_date, amount, currency, status)
    SELECT ur.user_id, sc.id, v_today, sc.daily_amount, sc.currency, 'pending'
    FROM salary_configs sc
    JOIN user_roles ur ON ur.role::text = sc.role
    WHERE sc.is_active = true
      AND sc.effective_from <= v_today
      AND (sc.effective_until IS NULL OR sc.effective_until >= v_today)
    ON CONFLICT (user_id, payment_date) DO NOTHING;

    GET DIAGNOSTICS v_count = ROW_COUNT;

    -- Create ACCRUAL ledger entries for each new payment
    INSERT INTO payroll_ledger_entries (user_id, entry_type, debit_account, credit_account, amount, currency, reference_type, reference_id, description, period_month)
    SELECT sp.user_id, 'ACCRUAL', '6200-SALARY-EXPENSE', '2300-SALARY-PAYABLE',
           sp.amount, sp.currency, 'salary_payment', sp.id,
           'Daily salary accrual ' || v_today, v_month
    FROM salary_payments sp
    WHERE sp.payment_date = v_today
      AND sp.status = 'pending'
      AND NOT EXISTS (
        SELECT 1 FROM payroll_ledger_entries ple
        WHERE ple.reference_type = 'salary_payment' AND ple.reference_id = sp.id AND ple.entry_type = 'ACCRUAL'
      );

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
    RAISE;
  END;
END;
$$;

-- 8️⃣ UPGRADE generate_salary_invoice WITH period check + currency NULL guard + ledger + events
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
BEGIN
  -- PERMISSION CHECK
  v_caller := auth.uid();
  IF v_caller IS NOT NULL THEN
    IF v_caller <> p_user_id AND NOT public.has_role(v_caller, 'super_admin') THEN
      RAISE EXCEPTION 'Permission denied';
    END IF;
  END IF;

  v_month_start := date_trunc('month', p_month)::date;
  v_month_end := (date_trunc('month', p_month) + interval '1 month' - interval '1 day')::date;

  -- PERIOD CLOSE CHECK
  IF EXISTS (SELECT 1 FROM payroll_period_closures WHERE period_month = v_month_start) THEN
    RAISE EXCEPTION 'Payroll period % is closed. Cannot generate invoice.', v_month_start;
  END IF;

  -- Advisory lock per user+month
  v_lock_key := abs(hashtext(p_user_id::text || v_month_start::text));
  PERFORM pg_advisory_xact_lock(v_lock_key);

  -- IDEMPOTENCY
  SELECT id INTO v_invoice_id FROM salary_invoices WHERE user_id = p_user_id AND month = v_month_start;
  IF FOUND THEN RETURN v_invoice_id; END IF;

  -- MULTI-CURRENCY GUARD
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

  -- CURRENCY NULL GUARD
  IF v_currency IS NULL THEN
    RAISE EXCEPTION 'Currency missing for salary payments of user % in month %', p_user_id, v_month_start;
  END IF;

  IF v_total = 0 THEN
    RAISE EXCEPTION 'No pending payments for user % in month %', p_user_id, v_month_start;
  END IF;

  v_seq := nextval('salary_invoice_seq');
  v_invoice_number := 'SAL-' || to_char(v_month_start, 'YYYYMM') || '-' || lpad(v_seq::text, 4, '0');
  v_invoice_id := gen_random_uuid();

  INSERT INTO salary_invoices (id, user_id, month, total_amount, currency, invoice_number, status)
  VALUES (v_invoice_id, p_user_id, v_month_start, v_total, v_currency, v_invoice_number, 'issued');

  UPDATE salary_payments
  SET status = 'invoiced', invoice_id = v_invoice_id
  WHERE user_id = p_user_id AND payment_date BETWEEN v_month_start AND v_month_end AND status = 'pending';

  -- LEDGER: liability → payable
  INSERT INTO payroll_ledger_entries (user_id, entry_type, debit_account, credit_account, amount, currency, reference_type, reference_id, description, period_month)
  VALUES (p_user_id, 'PAYMENT', '2300-SALARY-PAYABLE', '1000-BANK-OTP', v_total, v_currency, 'salary_invoice', v_invoice_id, 'Invoice ' || v_invoice_number, v_month_start);

  -- EVENT
  INSERT INTO payroll_events (event_type, user_id, reference_type, reference_id, payload, actor_id)
  VALUES ('INVOICE_ISSUED', p_user_id, 'salary_invoice', v_invoice_id,
    jsonb_build_object('invoice_number', v_invoice_number, 'amount', v_total, 'currency', v_currency),
    v_caller);

  RETURN v_invoice_id;
END;
$$;

-- 9️⃣ CLOSE PAYROLL PERIOD FUNCTION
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

  -- Check no pending payments remain
  SELECT COUNT(*) INTO v_pending_count
  FROM salary_payments
  WHERE payment_date >= v_month_start
    AND payment_date < (v_month_start + interval '1 month')::date
    AND status = 'pending';

  IF v_pending_count > 0 THEN
    RAISE EXCEPTION 'Cannot close period %: % pending payments remain', v_month_start, v_pending_count;
  END IF;

  -- Balance snapshot
  SELECT jsonb_build_object(
    'total_invoiced', COALESCE(SUM(total_amount), 0),
    'invoice_count', COUNT(*),
    'currencies', jsonb_agg(DISTINCT currency)
  ) INTO v_snapshot
  FROM salary_invoices
  WHERE month = v_month_start;

  INSERT INTO payroll_period_closures (period_month, closed_by, notes, balance_snapshot)
  VALUES (v_month_start, COALESCE(v_caller, '00000000-0000-0000-0000-000000000000'::uuid), p_notes, v_snapshot);

  -- Event
  INSERT INTO payroll_events (event_type, payload, actor_id)
  VALUES ('PERIOD_CLOSED', jsonb_build_object('month', v_month_start, 'snapshot', v_snapshot), v_caller);
END;
$$;

REVOKE ALL ON FUNCTION public.close_payroll_period(DATE, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.close_payroll_period(DATE, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.close_payroll_period(DATE, TEXT) TO authenticated;

-- Re-apply core function permissions
REVOKE ALL ON FUNCTION public.process_daily_salaries() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_daily_salaries() TO service_role;
REVOKE ALL ON FUNCTION public.generate_salary_invoice(UUID, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_salary_invoice(UUID, DATE) TO service_role;
GRANT EXECUTE ON FUNCTION public.generate_salary_invoice(UUID, DATE) TO authenticated;

REVOKE ALL ON FUNCTION public.protect_period_closure() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.protect_ledger_entry() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.protect_status_history() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.log_invoice_status_change() FROM PUBLIC;
