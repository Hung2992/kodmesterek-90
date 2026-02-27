
-- =============================================================
-- ENTERPRISE PAYROLL PATCH: 9.2 → 9.8
-- =============================================================

-- 1️⃣ PAYROLL JOB LOGS (persistent audit trail for cron runs)
CREATE TABLE IF NOT EXISTS public.payroll_job_logs (
  id bigserial PRIMARY KEY,
  run_at timestamptz NOT NULL DEFAULT now(),
  result jsonb NOT NULL
);
ALTER TABLE public.payroll_job_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_job_logs FORCE ROW LEVEL SECURITY;

CREATE POLICY "Only super_admin can view payroll logs"
  ON public.payroll_job_logs FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));

-- 2️⃣ REPLACE OVERLAP TRIGGER WITH EXCLUDE CONSTRAINT
-- Drop the trigger-based approach
DROP TRIGGER IF EXISTS trg_salary_config_overlap ON salary_configs;
DROP FUNCTION IF EXISTS public.check_salary_config_overlap();

-- Need btree_gist for exclude constraints with non-geometric types
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Add exclude constraint: no overlapping active configs per role
-- First we need a helper: convert nullable effective_until to a bounded daterange
ALTER TABLE salary_configs
  ADD CONSTRAINT no_overlapping_active_configs
  EXCLUDE USING gist (
    role WITH =,
    daterange(effective_from, COALESCE(effective_until, '9999-12-31'::date), '[]') WITH &&
  )
  WHERE (is_active = true);

-- 3️⃣ FIX process_daily_salaries: daily_rate→daily_amount + salary_config_id + currency enforcement + persistent log
CREATE OR REPLACE FUNCTION public.process_daily_salaries()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today DATE := CURRENT_DATE;
  v_count INTEGER;
  v_lock_acquired BOOLEAN;
  v_result jsonb;
BEGIN
  v_lock_acquired := pg_try_advisory_lock(987654321);
  IF NOT v_lock_acquired THEN
    v_result := jsonb_build_object(
      'status', 'skipped',
      'reason', 'already running',
      'date', v_today
    );
    INSERT INTO payroll_job_logs(result) VALUES (v_result);
    RETURN v_result;
  END IF;

  BEGIN
    INSERT INTO salary_payments (user_id, salary_config_id, payment_date, amount, currency, status)
    SELECT 
      ur.user_id,
      sc.id,
      v_today,
      sc.daily_amount,
      sc.currency,
      'pending'
    FROM salary_configs sc
    JOIN user_roles ur ON ur.role::text = sc.role
    WHERE sc.is_active = true
      AND sc.effective_from <= v_today
      AND (sc.effective_until IS NULL OR sc.effective_until >= v_today)
    ON CONFLICT (user_id, payment_date) DO NOTHING;

    GET DIAGNOSTICS v_count = ROW_COUNT;

    PERFORM pg_advisory_unlock(987654321);

    v_result := jsonb_build_object(
      'status', 'success',
      'date', v_today,
      'payments_created', v_count
    );
    INSERT INTO payroll_job_logs(result) VALUES (v_result);
    RETURN v_result;

  EXCEPTION WHEN others THEN
    PERFORM pg_advisory_unlock(987654321);
    v_result := jsonb_build_object(
      'status', 'error',
      'date', v_today,
      'error', SQLERRM
    );
    INSERT INTO payroll_job_logs(result) VALUES (v_result);
    RAISE;
  END;
END;
$$;

-- 4️⃣ FIX generate_salary_invoice: multi-currency guard + advisory lock per user+month + idempotent ON CONFLICT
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
      RAISE EXCEPTION 'Permission denied: only super_admin or the user themselves can generate invoices';
    END IF;
  END IF;

  v_month_start := date_trunc('month', p_month)::date;
  v_month_end := (date_trunc('month', p_month) + interval '1 month' - interval '1 day')::date;

  -- Advisory lock per user+month to prevent race condition
  v_lock_key := abs(hashtext(p_user_id::text || v_month_start::text));
  PERFORM pg_advisory_xact_lock(v_lock_key);

  -- IDEMPOTENCY: return existing invoice
  SELECT id INTO v_invoice_id
  FROM salary_invoices
  WHERE user_id = p_user_id
    AND month = v_month_start;
  
  IF FOUND THEN
    RETURN v_invoice_id;
  END IF;

  -- MULTI-CURRENCY GUARD
  SELECT COUNT(DISTINCT currency) INTO v_currency_count
  FROM salary_payments
  WHERE user_id = p_user_id
    AND payment_date BETWEEN v_month_start AND v_month_end
    AND status = 'pending';

  IF v_currency_count > 1 THEN
    RAISE EXCEPTION 'Mixed currencies in month % for user %. Cannot generate single invoice.', v_month_start, p_user_id;
  END IF;

  -- Calculate total + derive single currency
  SELECT COALESCE(SUM(amount), 0), MAX(currency)
  INTO v_total, v_currency
  FROM salary_payments
  WHERE user_id = p_user_id
    AND payment_date BETWEEN v_month_start AND v_month_end
    AND status = 'pending';

  IF v_total = 0 THEN
    RAISE EXCEPTION 'No pending payments found for user % in month %', p_user_id, v_month_start;
  END IF;

  -- Sequence-based invoice number
  v_seq := nextval('salary_invoice_seq');
  v_invoice_number := 'SAL-' || to_char(v_month_start, 'YYYYMM') || '-' || lpad(v_seq::text, 4, '0');

  v_invoice_id := gen_random_uuid();

  INSERT INTO salary_invoices (id, user_id, month, total_amount, currency, invoice_number, status)
  VALUES (v_invoice_id, p_user_id, v_month_start, v_total, v_currency, v_invoice_number, 'issued');

  UPDATE salary_payments
  SET status = 'invoiced',
      invoice_id = v_invoice_id
  WHERE user_id = p_user_id
    AND payment_date BETWEEN v_month_start AND v_month_end
    AND status = 'pending';

  RETURN v_invoice_id;
END;
$$;

-- Re-apply permissions
REVOKE ALL ON FUNCTION public.process_daily_salaries() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_daily_salaries() TO service_role;

REVOKE ALL ON FUNCTION public.generate_salary_invoice(UUID, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_salary_invoice(UUID, DATE) TO service_role;
GRANT EXECUTE ON FUNCTION public.generate_salary_invoice(UUID, DATE) TO authenticated;
