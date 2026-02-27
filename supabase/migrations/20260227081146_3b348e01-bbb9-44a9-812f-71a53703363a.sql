
-- ============================================
-- KVANTOM OTP BANK PARTNERSHIP INFRASTRUCTURE
-- ============================================

-- 1. Partner Registry
CREATE TABLE public.strategic_partners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_name TEXT NOT NULL,
  partner_type TEXT NOT NULL DEFAULT 'bank', -- bank, investor, technology
  brand_name TEXT, -- e.g. "Kvantom OTP Bank"
  equity_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
  revenue_share_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
  share_count INTEGER NOT NULL DEFAULT 0,
  total_shares INTEGER NOT NULL DEFAULT 100,
  contract_start_date DATE,
  contract_end_date DATE,
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  bank_account_iban TEXT,
  bank_account_swift TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.strategic_partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only strategic_partners" ON public.strategic_partners
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- 2. Revenue Share Ledger (automatic 49% tracking)
CREATE TABLE public.partner_revenue_ledger (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_id UUID NOT NULL REFERENCES public.strategic_partners(id),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  total_platform_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
  partner_share_percentage NUMERIC(5,2) NOT NULL,
  partner_share_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  platform_share_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'HUF',
  status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, paid, disputed
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  payment_reference TEXT,
  invoice_number TEXT,
  notes TEXT,
  calculation_hash TEXT, -- audit proof
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.partner_revenue_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only partner_revenue_ledger" ON public.partner_revenue_ledger
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- 3. Partner Team Members (20 delegates)
CREATE TABLE public.partner_team_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_id UUID NOT NULL REFERENCES public.strategic_partners(id),
  user_id UUID, -- linked Kvantom account if exists
  full_name TEXT NOT NULL,
  email TEXT,
  role_title TEXT NOT NULL DEFAULT 'Partner Representative',
  department TEXT,
  access_level TEXT NOT NULL DEFAULT 'observer', -- observer, reviewer, approver, admin
  is_active BOOLEAN NOT NULL DEFAULT true,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  left_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.partner_team_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only partner_team_members" ON public.partner_team_members
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- 4. SLA Guarantees
CREATE TABLE public.sla_guarantees (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  guarantee_type TEXT NOT NULL, -- error_fix, uptime, response_time, compensation
  title TEXT NOT NULL,
  description TEXT,
  commitment_value TEXT NOT NULL, -- e.g. "99.9%", "free", "24h", "full refund"
  penalty_description TEXT, -- what happens if SLA breached
  compensation_type TEXT DEFAULT 'financial', -- financial, credit, service
  max_compensation_amount NUMERIC(12,2),
  currency TEXT DEFAULT 'HUF',
  applies_to TEXT DEFAULT 'all', -- all, enterprise, partner
  is_active BOOLEAN NOT NULL DEFAULT true,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_until DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sla_guarantees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read sla_guarantees" ON public.sla_guarantees
  FOR SELECT USING (true);
CREATE POLICY "Admin manage sla_guarantees" ON public.sla_guarantees
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- 5. SLA Incident Log (when errors happen and we pay)
CREATE TABLE public.sla_incidents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  guarantee_id UUID REFERENCES public.sla_guarantees(id),
  reported_by UUID,
  affected_user_id UUID,
  affected_organization_id UUID,
  incident_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium', -- low, medium, high, critical
  description TEXT NOT NULL,
  root_cause TEXT,
  resolution TEXT,
  resolution_time_minutes INTEGER,
  compensation_amount NUMERIC(12,2) DEFAULT 0,
  compensation_currency TEXT DEFAULT 'HUF',
  compensation_status TEXT DEFAULT 'pending', -- pending, approved, paid, waived
  compensated_at TIMESTAMPTZ,
  incident_hash TEXT, -- audit proof
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sla_incidents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only sla_incidents" ON public.sla_incidents
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- Indexes
CREATE INDEX idx_partner_revenue_period ON public.partner_revenue_ledger(period_start, period_end);
CREATE INDEX idx_partner_revenue_status ON public.partner_revenue_ledger(status);
CREATE INDEX idx_partner_team_active ON public.partner_team_members(partner_id, is_active);
CREATE INDEX idx_sla_incidents_status ON public.sla_incidents(compensation_status);
CREATE INDEX idx_sla_guarantees_active ON public.sla_guarantees(is_active);

-- Updated_at triggers
CREATE TRIGGER update_strategic_partners_updated_at BEFORE UPDATE ON public.strategic_partners
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_partner_revenue_ledger_updated_at BEFORE UPDATE ON public.partner_revenue_ledger
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_partner_team_members_updated_at BEFORE UPDATE ON public.partner_team_members
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_sla_guarantees_updated_at BEFORE UPDATE ON public.sla_guarantees
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_sla_incidents_updated_at BEFORE UPDATE ON public.sla_incidents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
