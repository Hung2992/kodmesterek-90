
-- Investments table
CREATE TABLE public.investments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'equity',
  invested_amount NUMERIC(18,2) NOT NULL DEFAULT 0,
  current_value NUMERIC(18,2) NOT NULL DEFAULT 0,
  ownership_pct NUMERIC(6,3),
  currency TEXT NOT NULL DEFAULT 'HUF',
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  invested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own investments"
  ON public.investments FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own investments"
  ON public.investments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own investments"
  ON public.investments FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own investments"
  ON public.investments FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Portfolio summary view (calculated from real data)
CREATE OR REPLACE VIEW public.portfolio_summary AS
SELECT
  user_id,
  COUNT(*) AS total_investments,
  SUM(invested_amount) AS total_invested,
  SUM(current_value) AS total_current_value,
  CASE WHEN SUM(invested_amount) > 0
    THEN ROUND(((SUM(current_value) - SUM(invested_amount)) / SUM(invested_amount)) * 100, 2)
    ELSE 0
  END AS total_return_pct,
  SUM(current_value) - SUM(invested_amount) AS total_profit
FROM public.investments
WHERE status = 'active'
GROUP BY user_id;

-- Real transactions table (replaces mock TransactionService)
CREATE TABLE public.financial_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'withdrawal', 'deposit', 'pending')),
  amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'HUF',
  method TEXT NOT NULL DEFAULT 'bank_transfer',
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  reference_id TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON public.financial_transactions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
  ON public.financial_transactions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Admin can view all
CREATE POLICY "Admins can view all transactions"
  ON public.financial_transactions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can view all investments"
  ON public.investments FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
