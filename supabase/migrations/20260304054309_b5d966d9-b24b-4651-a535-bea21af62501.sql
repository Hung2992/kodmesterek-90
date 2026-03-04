
-- =============================================================
-- FINTECH GRADE PAYOUT HARDENING v3 – EMI-level
-- =============================================================

-- 1️⃣ NUMERIC precision hardening
ALTER TABLE public.user_balances
  ALTER COLUMN available_balance TYPE NUMERIC(18,2),
  ALTER COLUMN pending_balance TYPE NUMERIC(18,2),
  ALTER COLUMN total_withdrawn TYPE NUMERIC(18,2);

ALTER TABLE public.payout_requests
  ALTER COLUMN amount TYPE NUMERIC(18,2);

ALTER TABLE public.balance_ledger
  ALTER COLUMN change_amount TYPE NUMERIC(18,2),
  ALTER COLUMN balance_after TYPE NUMERIC(18,2);

-- 2️⃣ Idempotency key on payout_requests
ALTER TABLE public.payout_requests
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_payout_idempotency
  ON public.payout_requests (user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- 3️⃣ Daily withdrawal limits in payout_settings
ALTER TABLE public.payout_settings
  ADD COLUMN IF NOT EXISTS daily_withdrawal_limit NUMERIC(18,2) DEFAULT 500000,
  ADD COLUMN IF NOT EXISTS max_daily_requests INTEGER DEFAULT 10,
  ADD COLUMN IF NOT EXISTS cooldown_minutes INTEGER DEFAULT 5;

-- 4️⃣ Upgrade create_payout_request to v3
CREATE OR REPLACE FUNCTION public.create_payout_request(
  p_bank_account_id UUID,
  p_amount NUMERIC,
  p_notes TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  status public.payout_status,
  auto_approved BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_balance RECORD;
  v_settings RECORD;
  v_auto_approve BOOLEAN;
  v_approval_type public.payout_approval_type;
  v_status public.payout_status;
  v_payout_id UUID;
  v_new_available NUMERIC(18,2);
  v_daily_total NUMERIC(18,2);
  v_daily_count INTEGER;
  v_last_payout_at TIMESTAMPTZ;
  v_existing_id UUID;
BEGIN
  -- Auth check
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'NOT_AUTHENTICATED';
  END IF;

  -- Idempotency check
  IF p_idempotency_key IS NOT NULL THEN
    SELECT pr.id INTO v_existing_id
    FROM public.payout_requests pr
    WHERE pr.user_id = v_user_id AND pr.idempotency_key = p_idempotency_key;
    
    IF v_existing_id IS NOT NULL THEN
      RETURN QUERY
        SELECT pr.id, pr.status, pr.auto_approved
        FROM public.payout_requests pr
        WHERE pr.id = v_existing_id;
      RETURN;
    END IF;
  END IF;

  -- Amount validation
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'INVALID_AMOUNT';
  END IF;

  -- Round to 2 decimal places
  p_amount := ROUND(p_amount, 2);

  -- Verify bank account ownership + verified status
  IF NOT EXISTS (
    SELECT 1 FROM public.user_bank_accounts
    WHERE user_bank_accounts.id = p_bank_account_id
      AND user_bank_accounts.user_id = v_user_id
      AND user_bank_accounts.is_verified = true
  ) THEN
    RAISE EXCEPTION 'BANK_ACCOUNT_INVALID';
  END IF;

  -- Load settings with shared lock
  SELECT * INTO v_settings
  FROM public.payout_settings
  LIMIT 1
  FOR SHARE;

  -- Min/max enforcement
  IF v_settings IS NOT NULL THEN
    IF p_amount < v_settings.min_payout_amount THEN
      RAISE EXCEPTION 'AMOUNT_BELOW_MINIMUM';
    END IF;
    IF p_amount > v_settings.max_payout_amount THEN
      RAISE EXCEPTION 'AMOUNT_ABOVE_MAXIMUM';
    END IF;
  END IF;

  -- Lock balance row
  SELECT * INTO v_balance
  FROM public.user_balances
  WHERE user_balances.user_id = v_user_id
  FOR UPDATE;

  IF v_balance IS NULL THEN
    RAISE EXCEPTION 'NO_BALANCE_RECORD';
  END IF;

  -- Currency consistency
  IF v_balance.currency != COALESCE(v_settings.payout_currency, 'HUF') THEN
    RAISE EXCEPTION 'CURRENCY_MISMATCH';
  END IF;

  -- Balance check
  IF v_balance.available_balance < p_amount THEN
    RAISE EXCEPTION 'INSUFFICIENT_BALANCE';
  END IF;

  -- Daily withdrawal aggregate check
  IF v_settings IS NOT NULL THEN
    SELECT COALESCE(SUM(pr.amount), 0), COUNT(*)
    INTO v_daily_total, v_daily_count
    FROM public.payout_requests pr
    WHERE pr.user_id = v_user_id
      AND pr.created_at >= (now() - interval '24 hours')
      AND pr.status != 'rejected'
      AND pr.status != 'cancelled';

    IF v_settings.daily_withdrawal_limit IS NOT NULL
       AND (v_daily_total + p_amount) > v_settings.daily_withdrawal_limit THEN
      RAISE EXCEPTION 'DAILY_LIMIT_EXCEEDED';
    END IF;

    IF v_settings.max_daily_requests IS NOT NULL
       AND v_daily_count >= v_settings.max_daily_requests THEN
      RAISE EXCEPTION 'DAILY_REQUEST_LIMIT_EXCEEDED';
    END IF;

    -- Cooldown check
    IF v_settings.cooldown_minutes IS NOT NULL AND v_settings.cooldown_minutes > 0 THEN
      SELECT MAX(pr.created_at) INTO v_last_payout_at
      FROM public.payout_requests pr
      WHERE pr.user_id = v_user_id
        AND pr.created_at >= (now() - (v_settings.cooldown_minutes || ' minutes')::interval);

      IF v_last_payout_at IS NOT NULL THEN
        RAISE EXCEPTION 'COOLDOWN_ACTIVE';
      END IF;
    END IF;
  END IF;

  -- Determine approval
  v_auto_approve := v_settings IS NOT NULL
    AND v_settings.auto_approve_enabled
    AND p_amount <= v_settings.auto_approve_threshold;

  IF v_auto_approve THEN
    v_approval_type := 'auto';
    v_status := 'approved';
  ELSIF v_settings IS NOT NULL AND v_settings.auto_approve_enabled THEN
    v_approval_type := 'threshold';
    v_status := 'pending';
  ELSE
    v_approval_type := 'manual';
    v_status := 'pending';
  END IF;

  -- Atomic balance deduction
  v_new_available := v_balance.available_balance - p_amount;

  UPDATE public.user_balances
  SET available_balance = v_new_available,
      pending_balance = user_balances.pending_balance + p_amount,
      updated_at = now()
  WHERE user_balances.user_id = v_user_id;

  -- Create payout
  INSERT INTO public.payout_requests (
    user_id, bank_account_id, amount, currency, notes,
    approval_type, auto_approved, status, approved_at, idempotency_key
  ) VALUES (
    v_user_id, p_bank_account_id, p_amount,
    COALESCE(v_settings.payout_currency, 'HUF'), p_notes,
    v_approval_type, v_auto_approve, v_status,
    CASE WHEN v_auto_approve THEN now() ELSE NULL END,
    p_idempotency_key
  ) RETURNING payout_requests.id INTO v_payout_id;

  -- Ledger entry
  INSERT INTO public.balance_ledger (
    user_id, change_amount, balance_after, reason, reference_type, reference_id
  ) VALUES (
    v_user_id, -p_amount, v_new_available,
    CASE WHEN v_auto_approve THEN 'Kifizetés (auto-approved)' ELSE 'Kifizetés igénylés' END,
    'payout_request', v_payout_id
  );

  RETURN QUERY SELECT v_payout_id, v_status, v_auto_approve;
END;
$$;

-- Strict ownership + revoke
ALTER FUNCTION public.create_payout_request(UUID, NUMERIC, TEXT, TEXT) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.create_payout_request(UUID, NUMERIC, TEXT, TEXT) FROM public;
GRANT EXECUTE ON FUNCTION public.create_payout_request(UUID, NUMERIC, TEXT, TEXT) TO authenticated;

-- Drop old 3-param version if exists
DROP FUNCTION IF EXISTS public.create_payout_request(UUID, NUMERIC, TEXT);

-- 5️⃣ Admin approve/reject RPC with rollback safety
CREATE OR REPLACE FUNCTION public.admin_process_payout(
  p_payout_id UUID,
  p_action TEXT, -- 'approve' or 'reject'
  p_reason TEXT DEFAULT NULL
)
RETURNS public.payout_status
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id UUID;
  v_payout RECORD;
  v_new_status public.payout_status;
BEGIN
  v_admin_id := auth.uid();
  IF v_admin_id IS NULL THEN
    RAISE EXCEPTION 'NOT_AUTHENTICATED';
  END IF;

  -- Admin check
  IF NOT public.has_role(v_admin_id, 'super_admin') THEN
    RAISE EXCEPTION 'INSUFFICIENT_PRIVILEGES';
  END IF;

  IF p_action NOT IN ('approve', 'reject') THEN
    RAISE EXCEPTION 'INVALID_ACTION';
  END IF;

  -- Lock payout row
  SELECT * INTO v_payout
  FROM public.payout_requests
  WHERE payout_requests.id = p_payout_id
  FOR UPDATE;

  IF v_payout IS NULL THEN
    RAISE EXCEPTION 'PAYOUT_NOT_FOUND';
  END IF;

  IF v_payout.status != 'pending' THEN
    RAISE EXCEPTION 'PAYOUT_NOT_PENDING';
  END IF;

  IF p_action = 'approve' THEN
    v_new_status := 'approved';

    UPDATE public.payout_requests
    SET status = 'approved',
        approved_by = v_admin_id,
        approved_at = now(),
        updated_at = now()
    WHERE payout_requests.id = p_payout_id;

  ELSIF p_action = 'reject' THEN
    v_new_status := 'rejected';

    -- Rollback balance: pending → available
    UPDATE public.user_balances
    SET available_balance = user_balances.available_balance + v_payout.amount,
        pending_balance = user_balances.pending_balance - v_payout.amount,
        updated_at = now()
    WHERE user_balances.user_id = v_payout.user_id;

    UPDATE public.payout_requests
    SET status = 'rejected',
        rejected_by = v_admin_id,
        rejected_at = now(),
        rejection_reason = p_reason,
        updated_at = now()
    WHERE payout_requests.id = p_payout_id;

    -- Ledger: rollback entry
    INSERT INTO public.balance_ledger (
      user_id, change_amount, balance_after, reason, reference_type, reference_id
    ) VALUES (
      v_payout.user_id,
      v_payout.amount,
      (SELECT ub.available_balance FROM public.user_balances ub WHERE ub.user_id = v_payout.user_id),
      'Kifizetés elutasítva' || COALESCE(' - ' || p_reason, ''),
      'payout_rejection', p_payout_id
    );
  END IF;

  RETURN v_new_status;
END;
$$;

ALTER FUNCTION public.admin_process_payout(UUID, TEXT, TEXT) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.admin_process_payout(UUID, TEXT, TEXT) FROM public;
GRANT EXECUTE ON FUNCTION public.admin_process_payout(UUID, TEXT, TEXT) TO authenticated;

-- 6️⃣ Mark payout as paid RPC
CREATE OR REPLACE FUNCTION public.admin_mark_payout_paid(
  p_payout_id UUID,
  p_payment_reference TEXT DEFAULT NULL
)
RETURNS public.payout_status
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id UUID;
  v_payout RECORD;
BEGIN
  v_admin_id := auth.uid();
  IF NOT public.has_role(v_admin_id, 'super_admin') THEN
    RAISE EXCEPTION 'INSUFFICIENT_PRIVILEGES';
  END IF;

  SELECT * INTO v_payout
  FROM public.payout_requests
  WHERE payout_requests.id = p_payout_id
  FOR UPDATE;

  IF v_payout IS NULL THEN
    RAISE EXCEPTION 'PAYOUT_NOT_FOUND';
  END IF;

  IF v_payout.status != 'approved' THEN
    RAISE EXCEPTION 'PAYOUT_NOT_APPROVED';
  END IF;

  -- Move from pending to withdrawn
  UPDATE public.user_balances
  SET pending_balance = user_balances.pending_balance - v_payout.amount,
      total_withdrawn = user_balances.total_withdrawn + v_payout.amount,
      updated_at = now()
  WHERE user_balances.user_id = v_payout.user_id;

  UPDATE public.payout_requests
  SET status = 'paid',
      paid_at = now(),
      payment_reference = p_payment_reference,
      updated_at = now()
  WHERE payout_requests.id = p_payout_id;

  -- Ledger
  INSERT INTO public.balance_ledger (
    user_id, change_amount, balance_after, reason, reference_type, reference_id
  ) VALUES (
    v_payout.user_id, 0,
    (SELECT ub.available_balance FROM public.user_balances ub WHERE ub.user_id = v_payout.user_id),
    'Kifizetés teljesítve' || COALESCE(' - ref: ' || p_payment_reference, ''),
    'payout_paid', p_payout_id
  );

  RETURN 'paid'::public.payout_status;
END;
$$;

ALTER FUNCTION public.admin_mark_payout_paid(UUID, TEXT) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.admin_mark_payout_paid(UUID, TEXT) FROM public;
GRANT EXECUTE ON FUNCTION public.admin_mark_payout_paid(UUID, TEXT) TO authenticated;
