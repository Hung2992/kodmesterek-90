
-- Owner revenue configuration
CREATE TABLE public.owner_revenue_config (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_user_id UUID REFERENCES auth.users(id) NOT NULL,
  owner_share_percentage NUMERIC(5,2) NOT NULL DEFAULT 60.00,
  platform_share_percentage NUMERIC(5,2) NOT NULL DEFAULT 40.00,
  paypal_email TEXT,
  payout_currency TEXT NOT NULL DEFAULT 'EUR',
  auto_payout_enabled BOOLEAN NOT NULL DEFAULT false,
  auto_payout_threshold NUMERIC(18,2) DEFAULT 100.00,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Monthly owner revenue summary
CREATE TABLE public.owner_revenue_monthly (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  month DATE NOT NULL,
  total_revenue NUMERIC(18,2) NOT NULL DEFAULT 0,
  subscription_revenue NUMERIC(18,2) NOT NULL DEFAULT 0,
  transaction_revenue NUMERIC(18,2) NOT NULL DEFAULT 0,
  other_revenue NUMERIC(18,2) NOT NULL DEFAULT 0,
  owner_share NUMERIC(18,2) NOT NULL DEFAULT 0,
  platform_share NUMERIC(18,2) NOT NULL DEFAULT 0,
  owner_share_percentage NUMERIC(5,2) NOT NULL DEFAULT 60.00,
  paid_out NUMERIC(18,2) NOT NULL DEFAULT 0,
  pending_payout NUMERIC(18,2) GENERATED ALWAYS AS (owner_share - paid_out) STORED,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(month)
);

-- Owner payout log
CREATE TABLE public.owner_payouts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  month_id UUID REFERENCES public.owner_revenue_monthly(id),
  amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  payment_method TEXT NOT NULL DEFAULT 'paypal',
  paypal_email TEXT,
  paypal_payout_id TEXT,
  paypal_batch_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  processed_at TIMESTAMP WITH TIME ZONE,
  failed_reason TEXT,
  requested_by UUID REFERENCES auth.users(id)
);

-- RLS
ALTER TABLE public.owner_revenue_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_revenue_monthly ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage owner config"
  ON public.owner_revenue_config FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can view owner revenue"
  ON public.owner_revenue_monthly FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage owner payouts"
  ON public.owner_payouts FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Auto-update updated_at triggers
CREATE TRIGGER set_owner_revenue_config_updated
  BEFORE UPDATE ON public.owner_revenue_config
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER set_owner_revenue_monthly_updated
  BEFORE UPDATE ON public.owner_revenue_monthly
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
