
-- =============================================================
-- FINTECH GRADE PAYOUT HARDENING v2
-- =============================================================

-- 1️⃣ Add 'cancelled' to existing payout_status enum if missing
DO $$ BEGIN
  ALTER TYPE public.payout_status ADD VALUE IF NOT EXISTS 'cancelled';
EXCEPTION WHEN others THEN NULL;
END $$;

-- Convert status column to use enum (if not already)
DO $$ BEGIN
  ALTER TABLE public.payout_requests
    ALTER COLUMN status DROP DEFAULT;
  ALTER TABLE public.payout_requests
    ALTER COLUMN status TYPE public.payout_status USING status::public.payout_status;
  ALTER TABLE public.payout_requests
    ALTER COLUMN status SET DEFAULT 'pending';
EXCEPTION WHEN others THEN NULL;
END $$;

-- 2️⃣ ENUM for approval type
CREATE TYPE public.payout_approval_type AS ENUM ('auto', 'manual', 'threshold');

DO $$ BEGIN
  ALTER TABLE public.payout_requests
    ALTER COLUMN approval_type TYPE public.payout_approval_type USING approval_type::public.payout_approval_type;
EXCEPTION WHEN others THEN NULL;
END $$;

-- 3️⃣ Non-negative balance constraints
DO $$ BEGIN
  ALTER TABLE public.user_balances ADD CONSTRAINT balance_non_negative CHECK (available_balance >= 0);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE public.user_balances ADD CONSTRAINT pending_non_negative CHECK (pending_balance >= 0);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE public.user_balances ADD CONSTRAINT withdrawn_non_negative CHECK (total_withdrawn >= 0);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 4️⃣ Single row constraint for payout_settings
CREATE UNIQUE INDEX IF NOT EXISTS one_payout_settings_row ON public.payout_settings ((true));

-- 5️⃣ Bank account ownership trigger
CREATE OR REPLACE FUNCTION public.check_bank_account_owner()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.user_bank_accounts
    WHERE id = NEW.bank_account_id AND user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'Bank account does not belong to user';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_check_bank_account_owner ON public.payout_requests;
CREATE TRIGGER trg_check_bank_account_owner
BEFORE INSERT ON public.payout_requests
FOR EACH ROW EXECUTE FUNCTION public.check_bank_account_owner();

-- 6️⃣ Auto-manage is_primary
CREATE OR REPLACE FUNCTION public.ensure_single_primary_bank()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_primary = true THEN
    UPDATE public.user_bank_accounts
    SET is_primary = false
    WHERE user_id = NEW.user_id AND id != NEW.id AND is_primary = true;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ensure_single_primary_bank ON public.user_bank_accounts;
CREATE TRIGGER trg_ensure_single_primary_bank
BEFORE INSERT OR UPDATE OF is_primary ON public.user_bank_accounts
FOR EACH ROW EXECUTE FUNCTION public.ensure_single_primary_bank();

-- 7️⃣ Balance ledger table
CREATE TABLE IF NOT EXISTS public.balance_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  change_amount NUMERIC NOT NULL,
  balance_after NUMERIC NOT NULL,
  reason TEXT NOT NULL,
  reference_type TEXT,
  reference_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.balance_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own ledger" ON public.balance_ledger;
CREATE POLICY "Users can view own ledger"
ON public.balance_ledger FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all ledger" ON public.balance_ledger;
CREATE POLICY "Admins can view all ledger"
ON public.balance_ledger FOR SELECT USING (public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "No direct insert" ON public.balance_ledger;
CREATE POLICY "No direct insert"
ON public.balance_ledger FOR INSERT WITH CHECK (false);

CREATE INDEX IF NOT EXISTS idx_balance_ledger_user ON public.balance_ledger(user_id);
CREATE INDEX IF NOT EXISTS idx_balance_ledger_ref ON public.balance_ledger(reference_type, reference_id);

-- 8️⃣ Auto-create user_balances on profile creation
CREATE OR REPLACE FUNCTION public.create_user_balance_on_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_balances (user_id, available_balance, pending_balance, total_withdrawn, currency)
  VALUES (NEW.id, 0, 0, 0, 'HUF')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- 9️⃣ REVOKE direct INSERT on payout_requests
DROP POLICY IF EXISTS "Users can create own payout requests" ON public.payout_requests;

-- 🔟 ATOMIC PAYOUT RPC
CREATE OR REPLACE FUNCTION public.create_payout_request(
  p_bank_account_id UUID,
  p_amount NUMERIC,
  p_notes TEXT DEFAULT NULL
)
RETURNS UUID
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
  v_new_available NUMERIC;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;

  -- Verify bank account ownership
  IF NOT EXISTS (
    SELECT 1 FROM public.user_bank_accounts
    WHERE id = p_bank_account_id AND user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Bank account not found or does not belong to user';
  END IF;

  -- Load settings
  SELECT * INTO v_settings FROM public.payout_settings LIMIT 1;

  -- Min/max enforcement
  IF v_settings IS NOT NULL THEN
    IF p_amount < v_settings.min_payout_amount THEN
      RAISE EXCEPTION 'Amount below minimum';
    END IF;
    IF p_amount > v_settings.max_payout_amount THEN
      RAISE EXCEPTION 'Amount above maximum';
    END IF;
  END IF;

  -- Lock balance row (race condition proof)
  SELECT * INTO v_balance FROM public.user_balances
  WHERE user_id = v_user_id FOR UPDATE;

  IF v_balance IS NULL THEN
    RAISE EXCEPTION 'No balance record found';
  END IF;

  IF v_balance.available_balance < p_amount THEN
    RAISE EXCEPTION 'Insufficient balance';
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
      pending_balance = pending_balance + p_amount,
      updated_at = now()
  WHERE user_id = v_user_id;

  -- Create payout
  INSERT INTO public.payout_requests (
    user_id, bank_account_id, amount, currency, notes,
    approval_type, auto_approved, status, approved_at
  ) VALUES (
    v_user_id, p_bank_account_id, p_amount,
    COALESCE(v_settings.payout_currency, 'HUF'), p_notes,
    v_approval_type, v_auto_approve, v_status,
    CASE WHEN v_auto_approve THEN now() ELSE NULL END
  ) RETURNING id INTO v_payout_id;

  -- Ledger entry
  INSERT INTO public.balance_ledger (
    user_id, change_amount, balance_after, reason, reference_type, reference_id
  ) VALUES (
    v_user_id, -p_amount, v_new_available,
    'Kifizetés igénylés' || CASE WHEN v_auto_approve THEN ' (auto-approved)' ELSE '' END,
    'payout_request', v_payout_id
  );

  RETURN v_payout_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_payout_request(UUID, NUMERIC, TEXT) TO authenticated;
