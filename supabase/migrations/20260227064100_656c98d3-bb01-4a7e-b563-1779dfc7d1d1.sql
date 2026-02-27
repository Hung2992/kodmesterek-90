
-- =============================================================
-- ENTERPRISE PAYROLL UPGRADE: 8/10 → 9.5/10
-- =============================================================

-- 1️⃣ SEQUENCE-BASED INVOICE NUMBERING (race-condition safe)
CREATE SEQUENCE IF NOT EXISTS salary_invoice_seq START 1;

-- 2️⃣ SALARY CONFIG OVERLAP PREVENTION
-- Prevent overlapping configs for the same role
CREATE OR REPLACE FUNCTION public.check_salary_config_overlap()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM salary_configs
    WHERE role = NEW.role
      AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
      AND is_active = true
      AND NEW.is_active = true
      AND (
        (NEW.effective_until IS NULL AND effective_until IS NULL)
        OR (NEW.effective_until IS NULL AND effective_from <= COALESCE(NEW.effective_until, '9999-12-31'::date))
        OR (effective_until IS NULL AND NEW.effective_from <= COALESCE(effective_until, '9999-12-31'::date))
        OR (NEW.effective_from <= effective_until AND effective_from <= NEW.effective_until)
      )
  ) THEN
    RAISE EXCEPTION 'Overlapping active salary config exists for role: %', NEW.role;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_salary_config_overlap
  BEFORE INSERT OR UPDATE ON salary_configs
  FOR EACH ROW
  EXECUTE FUNCTION check_salary_config_overlap();

-- 3️⃣ IMMUTABLE INVOICE TRIGGER (issued/paid invoices cannot be modified)
CREATE OR REPLACE FUNCTION public.protect_immutable_invoice()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status IN ('issued', 'paid') THEN
      RAISE EXCEPTION 'Cannot delete invoice with status: %', OLD.status;
    END IF;
    RETURN OLD;
  END IF;
  
  IF TG_OP = 'UPDATE' THEN
    IF OLD.status IN ('issued', 'paid') THEN
      -- Only allow status transitions: issued→paid
      IF OLD.status = 'issued' AND NEW.status = 'paid' 
         AND OLD.total_amount = NEW.total_amount
         AND OLD.currency = NEW.currency
         AND OLD.invoice_number = NEW.invoice_number
         AND OLD.user_id = NEW.user_id
         AND OLD.month = NEW.month THEN
        RETURN NEW;
      END IF;
      RAISE EXCEPTION 'Cannot modify invoice with status: %. Only issued→paid transition allowed.', OLD.status;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_immutable_invoice
  BEFORE UPDATE OR DELETE ON salary_invoices
  FOR EACH ROW
  EXECUTE FUNCTION protect_immutable_invoice();

-- 4️⃣ UPGRADED process_daily_salaries — SET-BASED + ADVISORY LOCK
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
BEGIN
  -- Advisory lock to prevent concurrent execution
  v_lock_acquired := pg_try_advisory_lock(987654321);
  IF NOT v_lock_acquired THEN
    RETURN jsonb_build_object(
      'status', 'skipped',
      'reason', 'already running',
      'date', v_today
    );
  END IF;

  BEGIN
    -- Set-based insert: single query instead of nested loops
    INSERT INTO salary_payments (user_id, payment_date, amount, currency, status)
    SELECT 
      ur.user_id,
      v_today,
      sc.daily_rate,
      sc.currency,
      'pending'
    FROM salary_configs sc
    JOIN user_roles ur ON ur.role::text = sc.role
    WHERE sc.is_active = true
      AND sc.effective_from <= v_today
      AND (sc.effective_until IS NULL OR sc.effective_until >= v_today)
    ON CONFLICT (user_id, payment_date) DO NOTHING;

    GET DIAGNOSTICS v_count = ROW_COUNT;

    -- Release lock
    PERFORM pg_advisory_unlock(987654321);

    RETURN jsonb_build_object(
      'status', 'success',
      'date', v_today,
      'payments_created', v_count
    );
  EXCEPTION WHEN others THEN
    PERFORM pg_advisory_unlock(987654321);
    RAISE;
  END;
END;
$$;

-- 5️⃣ UPGRADED generate_salary_invoice — IDEMPOTENT + PERMISSION CHECK + DYNAMIC CURRENCY + SEQUENCE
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
  v_invoice_id UUID;
  v_invoice_number TEXT;
  v_seq BIGINT;
  v_caller UUID;
BEGIN
  -- PERMISSION CHECK: only super_admin or the user themselves (via service_role)
  v_caller := auth.uid();
  IF v_caller IS NOT NULL THEN
    -- Called by authenticated user, not service_role
    IF v_caller <> p_user_id AND NOT public.has_role(v_caller, 'super_admin') THEN
      RAISE EXCEPTION 'Permission denied: only super_admin or the user themselves can generate invoices';
    END IF;
  END IF;
  -- If v_caller IS NULL → service_role call, always allowed

  v_month_start := date_trunc('month', p_month)::date;
  v_month_end := (date_trunc('month', p_month) + interval '1 month' - interval '1 day')::date;

  -- IDEMPOTENCY: return existing invoice if already generated
  SELECT id INTO v_invoice_id
  FROM salary_invoices
  WHERE user_id = p_user_id
    AND month = v_month_start;
  
  IF FOUND THEN
    RETURN v_invoice_id;
  END IF;

  -- Calculate total from pending payments, derive currency
  SELECT COALESCE(SUM(amount), 0), 
         COALESCE(MAX(currency), 'HUF')
  INTO v_total, v_currency
  FROM salary_payments
  WHERE user_id = p_user_id
    AND payment_date BETWEEN v_month_start AND v_month_end
    AND status = 'pending';

  IF v_total = 0 THEN
    RAISE EXCEPTION 'No pending payments found for user % in month %', p_user_id, v_month_start;
  END IF;

  -- Sequence-based invoice number (race-condition safe)
  v_seq := nextval('salary_invoice_seq');
  v_invoice_number := 'SAL-' || to_char(v_month_start, 'YYYYMM') || '-' || lpad(v_seq::text, 4, '0');

  v_invoice_id := gen_random_uuid();

  INSERT INTO salary_invoices (id, user_id, month, total_amount, currency, invoice_number, status)
  VALUES (v_invoice_id, p_user_id, v_month_start, v_total, v_currency, v_invoice_number, 'issued');

  -- Mark payments as invoiced
  UPDATE salary_payments
  SET status = 'invoiced',
      invoice_id = v_invoice_id
  WHERE user_id = p_user_id
    AND payment_date BETWEEN v_month_start AND v_month_end
    AND status = 'pending';

  RETURN v_invoice_id;
END;
$$;

-- Revoke public, grant only to service_role and authenticated (with in-function permission check)
REVOKE ALL ON FUNCTION public.process_daily_salaries() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_daily_salaries() TO service_role;

REVOKE ALL ON FUNCTION public.generate_salary_invoice(UUID, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_salary_invoice(UUID, DATE) TO service_role;
GRANT EXECUTE ON FUNCTION public.generate_salary_invoice(UUID, DATE) TO authenticated;

REVOKE ALL ON FUNCTION public.check_salary_config_overlap() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.protect_immutable_invoice() FROM PUBLIC;
