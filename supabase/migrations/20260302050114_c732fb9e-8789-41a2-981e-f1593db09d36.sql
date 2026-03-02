
-- 1. User bank accounts table
CREATE TABLE public.user_bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bank_name TEXT NOT NULL,
  account_holder_name TEXT NOT NULL,
  iban TEXT NOT NULL,
  swift_bic TEXT,
  currency TEXT NOT NULL DEFAULT 'HUF',
  is_primary BOOLEAN NOT NULL DEFAULT false,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ensure one primary per user
CREATE UNIQUE INDEX idx_user_bank_accounts_primary 
ON public.user_bank_accounts (user_id) WHERE is_primary = true;

ALTER TABLE public.user_bank_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bank accounts"
ON public.user_bank_accounts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bank accounts"
ON public.user_bank_accounts FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bank accounts"
ON public.user_bank_accounts FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own bank accounts"
ON public.user_bank_accounts FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all bank accounts"
ON public.user_bank_accounts FOR SELECT
USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'admin'));

-- 2. User balances table (platform balance, not crypto)
CREATE TABLE public.user_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  available_balance NUMERIC NOT NULL DEFAULT 0,
  pending_balance NUMERIC NOT NULL DEFAULT 0,
  total_withdrawn NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'HUF',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.user_balances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own balance"
ON public.user_balances FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all balances"
ON public.user_balances FOR SELECT
USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update balances"
ON public.user_balances FOR UPDATE
USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'admin'));

-- 3. Payout requests table (fiat payouts from platform balance)
CREATE TABLE public.payout_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bank_account_id UUID NOT NULL REFERENCES public.user_bank_accounts(id),
  amount NUMERIC NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'HUF',
  status TEXT NOT NULL DEFAULT 'pending',
  approval_type TEXT NOT NULL DEFAULT 'manual', -- 'auto', 'manual', 'threshold'
  auto_approved BOOLEAN NOT NULL DEFAULT false,
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMPTZ,
  rejected_by UUID REFERENCES auth.users(id),
  rejected_at TIMESTAMPTZ,
  rejection_reason TEXT,
  paid_at TIMESTAMPTZ,
  payment_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.payout_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payout requests"
ON public.payout_requests FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own payout requests"
ON public.payout_requests FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all payout requests"
ON public.payout_requests FOR SELECT
USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update payout requests"
ON public.payout_requests FOR UPDATE
USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'admin'));

-- 4. Payout settings (threshold config)
CREATE TABLE public.payout_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auto_approve_enabled BOOLEAN NOT NULL DEFAULT true,
  auto_approve_threshold NUMERIC NOT NULL DEFAULT 50000, -- HUF
  min_payout_amount NUMERIC NOT NULL DEFAULT 1000,
  max_payout_amount NUMERIC NOT NULL DEFAULT 5000000,
  payout_currency TEXT NOT NULL DEFAULT 'HUF',
  updated_by UUID REFERENCES auth.users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.payout_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can read payout settings"
ON public.payout_settings FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Admins can update payout settings"
ON public.payout_settings FOR UPDATE
USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'admin'));

-- Insert default settings
INSERT INTO public.payout_settings (auto_approve_enabled, auto_approve_threshold, min_payout_amount, max_payout_amount)
VALUES (true, 50000, 1000, 5000000);

-- 5. Trigger for updated_at
CREATE TRIGGER update_user_bank_accounts_updated_at
BEFORE UPDATE ON public.user_bank_accounts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payout_requests_updated_at
BEFORE UPDATE ON public.payout_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_balances_updated_at
BEFORE UPDATE ON public.user_balances
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
