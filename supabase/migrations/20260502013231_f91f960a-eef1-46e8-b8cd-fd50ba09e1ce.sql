-- Personal Finance Command Center - Private tables (owner-only access)

-- 1. Income entries (manual log of all earnings)
CREATE TABLE public.personal_income_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC(18,2) NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'HUF',
  source TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  description TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_recurring BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_personal_income_user_date ON public.personal_income_entries(user_id, received_at DESC);
CREATE INDEX idx_personal_income_category ON public.personal_income_entries(user_id, category);

ALTER TABLE public.personal_income_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own income"
  ON public.personal_income_entries FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "Users insert own income"
  ON public.personal_income_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own income"
  ON public.personal_income_entries FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "Users delete own income"
  ON public.personal_income_entries FOR DELETE
  USING (auth.uid() = user_id);

-- 2. Investments (manual portfolio tracking)
CREATE TABLE public.personal_investments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  asset_name TEXT NOT NULL,
  asset_type TEXT NOT NULL DEFAULT 'crypto',
  quantity NUMERIC(28,8) NOT NULL CHECK (quantity > 0),
  buy_price NUMERIC(18,2) NOT NULL CHECK (buy_price >= 0),
  current_price NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'EUR',
  purchase_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  sold BOOLEAN NOT NULL DEFAULT false,
  sold_price NUMERIC(18,2),
  sold_date TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_personal_investments_user ON public.personal_investments(user_id, purchase_date DESC);

ALTER TABLE public.personal_investments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own investments"
  ON public.personal_investments FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "Users insert own investments"
  ON public.personal_investments FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own investments"
  ON public.personal_investments FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "Users delete own investments"
  ON public.personal_investments FOR DELETE
  USING (auth.uid() = user_id);

-- 3. Stripe products/offers (your sellable products)
CREATE TABLE public.personal_stripe_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  mode TEXT NOT NULL DEFAULT 'payment' CHECK (mode IN ('payment','subscription','custom')),
  price_amount NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'eur',
  stripe_price_id TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  allow_custom_amount BOOLEAN NOT NULL DEFAULT false,
  min_amount NUMERIC(18,2),
  interval TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_personal_offers_user ON public.personal_stripe_offers(user_id, active);

ALTER TABLE public.personal_stripe_offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own offers"
  ON public.personal_stripe_offers FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "Users insert own offers"
  ON public.personal_stripe_offers FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own offers"
  ON public.personal_stripe_offers FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "Users delete own offers"
  ON public.personal_stripe_offers FOR DELETE
  USING (auth.uid() = user_id);

-- updated_at triggers
CREATE TRIGGER trg_personal_income_updated
  BEFORE UPDATE ON public.personal_income_entries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_personal_investments_updated
  BEFORE UPDATE ON public.personal_investments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_personal_offers_updated
  BEFORE UPDATE ON public.personal_stripe_offers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();