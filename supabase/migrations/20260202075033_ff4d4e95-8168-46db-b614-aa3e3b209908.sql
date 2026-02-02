-- =====================================================
-- REVENUE-SHARE SZERZŐDÉSES MODELL
-- Csapat és Pro csomagok bevétel-alapú díjazása
-- =====================================================

-- 1. Revenue Share szerződések tábla
CREATE TABLE public.revenue_share_contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contract_number TEXT NOT NULL UNIQUE,
  
  -- Csomag információk
  tier TEXT NOT NULL CHECK (tier IN ('csapat', 'pro', 'enterprise')),
  tier_display_name TEXT NOT NULL,
  
  -- Szerződés részletei
  revenue_share_percentage NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  min_monthly_fee NUMERIC(12,2) DEFAULT NULL, -- Opcionális minimum díj (hybrid modell)
  
  -- Szerződés státusz
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended', 'terminated')),
  
  -- ÁSZF és digitális elfogadás
  terms_accepted_at TIMESTAMPTZ,
  terms_version TEXT,
  acceptance_ip INET,
  acceptance_user_agent TEXT,
  
  -- E-aláírás (opcionális, contract_signatures-hoz kapcsolódik)
  signature_contract_id UUID REFERENCES public.contracts(id),
  
  -- Időszak
  effective_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  effective_until TIMESTAMPTZ, -- NULL = határozatlan idejű
  
  -- Stripe Connect
  stripe_connect_account_id TEXT,
  stripe_connect_status TEXT DEFAULT 'not_connected' CHECK (stripe_connect_status IN ('not_connected', 'pending', 'active', 'restricted')),
  
  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Havi bevétel nyilvántartás
CREATE TABLE public.revenue_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID NOT NULL REFERENCES public.revenue_share_contracts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Időszak
  report_month DATE NOT NULL, -- Mindig a hónap első napja
  
  -- Bevétel források (mindhárom módszer támogatása)
  
  -- 1. Platform tranzakciók (automatikus)
  platform_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
  platform_transactions_count INTEGER NOT NULL DEFAULT 0,
  
  -- 2. Stripe dashboard alapú (automatikus)
  stripe_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
  stripe_last_sync TIMESTAMPTZ,
  
  -- 3. Külső bevallás (manuális)
  declared_revenue NUMERIC(14,2) DEFAULT NULL,
  declared_at TIMESTAMPTZ,
  declaration_notes TEXT,
  
  -- Összesített bevétel (a legnagyobb értéket vesszük, vagy a validáltat)
  total_revenue NUMERIC(14,2) GENERATED ALWAYS AS (
    GREATEST(
      COALESCE(platform_revenue, 0),
      COALESCE(stripe_revenue, 0),
      COALESCE(declared_revenue, 0)
    )
  ) STORED,
  
  -- Számított díj
  calculated_fee NUMERIC(14,2) NOT NULL DEFAULT 0,
  min_fee_applied BOOLEAN NOT NULL DEFAULT false,
  
  -- Státusz
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'invoiced', 'paid', 'disputed')),
  confirmed_at TIMESTAMPTZ,
  confirmed_by UUID REFERENCES auth.users(id),
  
  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT unique_monthly_report UNIQUE (contract_id, report_month)
);

-- 3. Díjfizetések nyilvántartása
CREATE TABLE public.revenue_share_payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  report_id UUID NOT NULL REFERENCES public.revenue_reports(id) ON DELETE CASCADE,
  contract_id UUID NOT NULL REFERENCES public.revenue_share_contracts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Összeg
  amount NUMERIC(14,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'HUF',
  
  -- Fizetés módja
  payment_method TEXT NOT NULL CHECK (payment_method IN ('stripe_automatic', 'stripe_manual', 'bank_transfer', 'invoice')),
  
  -- Stripe referenciák
  stripe_payment_intent_id TEXT,
  stripe_invoice_id TEXT,
  stripe_transfer_id TEXT, -- Stripe Connect transfer
  
  -- Státusz
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
  
  -- Időpontok
  due_date DATE NOT NULL,
  paid_at TIMESTAMPTZ,
  
  -- Hiba kezelés
  failure_reason TEXT,
  retry_count INTEGER NOT NULL DEFAULT 0,
  
  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Szerződéses limitekhez és funkciókhoz
CREATE TABLE public.revenue_share_tiers (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  description TEXT,
  
  -- Revenue share konfiguráció
  revenue_share_percentage NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  min_monthly_fee NUMERIC(12,2) DEFAULT NULL,
  
  -- Funkció limites
  max_users INTEGER, -- NULL = korlátlan
  max_storage_gb INTEGER,
  api_access BOOLEAN NOT NULL DEFAULT false,
  priority_support BOOLEAN NOT NULL DEFAULT false,
  
  -- Feature flags
  features JSONB NOT NULL DEFAULT '[]',
  
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Alapértelmezett tier-ek
INSERT INTO public.revenue_share_tiers (id, display_name, description, revenue_share_percentage, min_monthly_fee, max_users, max_storage_gb, api_access, priority_support, features) VALUES
('csapat', 'Csapat', 'Kis csapatok számára - szerződés alapú', 10.00, 5000, 20, 50, true, false, '["team_collaboration", "advanced_reports", "api_access"]'),
('pro', 'Pro', 'Professzionális használatra - szerződés alapú', 10.00, 15000, NULL, 200, true, true, '["unlimited_users", "priority_support", "custom_integrations", "white_label"]'),
('enterprise', 'Enterprise', 'Egyedi szerződés nagyvállalatok számára', 8.00, 50000, NULL, NULL, true, true, '["dedicated_support", "sla_guarantee", "on_premise", "custom_development"]');

-- =====================================================
-- INDEXEK
-- =====================================================
CREATE INDEX idx_revenue_contracts_user ON public.revenue_share_contracts(user_id);
CREATE INDEX idx_revenue_contracts_status ON public.revenue_share_contracts(status);
CREATE INDEX idx_revenue_reports_contract ON public.revenue_reports(contract_id);
CREATE INDEX idx_revenue_reports_month ON public.revenue_reports(report_month);
CREATE INDEX idx_revenue_reports_user ON public.revenue_reports(user_id);
CREATE INDEX idx_revenue_payments_status ON public.revenue_share_payments(status);
CREATE INDEX idx_revenue_payments_due ON public.revenue_share_payments(due_date);

-- =====================================================
-- RLS POLICIES
-- =====================================================
ALTER TABLE public.revenue_share_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_share_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_share_tiers ENABLE ROW LEVEL SECURITY;

-- Contracts: Users can view their own, admins can view all
CREATE POLICY "Users can view own contracts"
  ON public.revenue_share_contracts FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can create own contracts"
  ON public.revenue_share_contracts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update contracts"
  ON public.revenue_share_contracts FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Reports: Users can view their own, admins can view/edit all
CREATE POLICY "Users can view own reports"
  ON public.revenue_reports FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can declare revenue"
  ON public.revenue_reports FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage reports"
  ON public.revenue_reports FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Payments: View own, admins manage
CREATE POLICY "Users can view own payments"
  ON public.revenue_share_payments FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage payments"
  ON public.revenue_share_payments FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Tiers: Everyone can read
CREATE POLICY "Anyone can view tiers"
  ON public.revenue_share_tiers FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage tiers"
  ON public.revenue_share_tiers FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Szerződésszám generálás
CREATE OR REPLACE FUNCTION public.generate_revenue_contract_number()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  year_code TEXT;
  seq_num INTEGER;
BEGIN
  year_code := to_char(NOW(), 'YYYY');
  
  SELECT COALESCE(MAX(
    CAST(SUBSTRING(contract_number FROM '[0-9]+$') AS INTEGER)
  ), 0) + 1
  INTO seq_num
  FROM public.revenue_share_contracts
  WHERE contract_number LIKE 'RS-' || year_code || '-%';
  
  NEW.contract_number := 'RS-' || year_code || '-' || LPAD(seq_num::TEXT, 5, '0');
  RETURN NEW;
END;
$$;

CREATE TRIGGER generate_revenue_contract_number_trigger
  BEFORE INSERT ON public.revenue_share_contracts
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_revenue_contract_number();

-- Díj kalkuláció
CREATE OR REPLACE FUNCTION public.calculate_revenue_share_fee(
  p_contract_id UUID,
  p_month DATE
)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_contract RECORD;
  v_report RECORD;
  v_calculated_fee NUMERIC;
BEGIN
  -- Get contract details
  SELECT * INTO v_contract
  FROM public.revenue_share_contracts
  WHERE id = p_contract_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found';
  END IF;
  
  -- Get report
  SELECT * INTO v_report
  FROM public.revenue_reports
  WHERE contract_id = p_contract_id AND report_month = p_month;
  
  IF NOT FOUND THEN
    RETURN 0;
  END IF;
  
  -- Calculate percentage fee
  v_calculated_fee := v_report.total_revenue * (v_contract.revenue_share_percentage / 100);
  
  -- Apply minimum if exists
  IF v_contract.min_monthly_fee IS NOT NULL AND v_calculated_fee < v_contract.min_monthly_fee THEN
    v_calculated_fee := v_contract.min_monthly_fee;
    
    -- Update report to show min fee was applied
    UPDATE public.revenue_reports
    SET 
      calculated_fee = v_calculated_fee,
      min_fee_applied = true,
      updated_at = now()
    WHERE id = v_report.id;
  ELSE
    UPDATE public.revenue_reports
    SET 
      calculated_fee = v_calculated_fee,
      min_fee_applied = false,
      updated_at = now()
    WHERE id = v_report.id;
  END IF;
  
  RETURN v_calculated_fee;
END;
$$;

-- Havi report létrehozása (ha nem létezik)
CREATE OR REPLACE FUNCTION public.ensure_monthly_revenue_report(
  p_contract_id UUID,
  p_month DATE DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_contract RECORD;
  v_report_month DATE;
  v_report_id UUID;
BEGIN
  -- Default to current month
  v_report_month := COALESCE(p_month, date_trunc('month', CURRENT_DATE)::DATE);
  
  -- Get contract
  SELECT * INTO v_contract
  FROM public.revenue_share_contracts
  WHERE id = p_contract_id AND status = 'active';
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Active contract not found';
  END IF;
  
  -- Create or get report
  INSERT INTO public.revenue_reports (
    contract_id,
    user_id,
    report_month,
    status
  )
  VALUES (
    p_contract_id,
    v_contract.user_id,
    v_report_month,
    'pending'
  )
  ON CONFLICT (contract_id, report_month) DO NOTHING
  RETURNING id INTO v_report_id;
  
  -- If no insert, get existing
  IF v_report_id IS NULL THEN
    SELECT id INTO v_report_id
    FROM public.revenue_reports
    WHERE contract_id = p_contract_id AND report_month = v_report_month;
  END IF;
  
  RETURN v_report_id;
END;
$$;

-- Updated at trigger
CREATE TRIGGER update_revenue_contracts_updated_at
  BEFORE UPDATE ON public.revenue_share_contracts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_revenue_reports_updated_at
  BEFORE UPDATE ON public.revenue_reports
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_revenue_payments_updated_at
  BEFORE UPDATE ON public.revenue_share_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();