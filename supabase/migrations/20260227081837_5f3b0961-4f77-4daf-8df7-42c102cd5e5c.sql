
-- ============================================
-- PARTNER LEGAL SHIELD INFRASTRUCTURE
-- ============================================

-- 1. Legal Contract Registry
CREATE TABLE public.legal_contract_registry (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_id UUID REFERENCES public.strategic_partners(id),
  contract_type TEXT NOT NULL, -- partnership, jv, licensing, nda, sla
  contract_title TEXT NOT NULL,
  contract_number TEXT,
  jurisdiction TEXT NOT NULL DEFAULT 'HU',
  governing_law TEXT NOT NULL DEFAULT 'Hungarian Law',
  effective_date DATE NOT NULL,
  expiration_date DATE,
  auto_renewal BOOLEAN DEFAULT false,
  renewal_period_months INTEGER,
  termination_notice_days INTEGER DEFAULT 90,
  contract_value NUMERIC(14,2),
  currency TEXT DEFAULT 'HUF',
  status TEXT NOT NULL DEFAULT 'draft', -- draft, pending_review, active, suspended, terminated, expired
  signed_by_us TEXT,
  signed_by_partner TEXT,
  signed_at TIMESTAMPTZ,
  contract_hash TEXT, -- document integrity hash
  storage_path TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.legal_contract_registry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only legal_contract_registry" ON public.legal_contract_registry
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- 2. Liability Cap Policy
CREATE TABLE public.liability_cap_policies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_id UUID REFERENCES public.strategic_partners(id),
  contract_id UUID REFERENCES public.legal_contract_registry(id),
  policy_name TEXT NOT NULL,
  max_compensation_per_event NUMERIC(14,2) NOT NULL,
  max_monthly_liability NUMERIC(14,2) NOT NULL,
  max_annual_liability NUMERIC(14,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'HUF',
  force_majeure_protocol JSONB DEFAULT '{"natural_disaster": true, "war": true, "regulatory_action": true, "pandemic": true}'::jsonb,
  exclusions JSONB DEFAULT '{"intentional_damage": true, "gross_negligence": true}'::jsonb,
  applies_to TEXT DEFAULT 'all', -- all, enterprise, partner
  is_active BOOLEAN NOT NULL DEFAULT true,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_until DATE,
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.liability_cap_policies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only liability_cap_policies" ON public.liability_cap_policies
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- 3. Brand Governance
CREATE TABLE public.brand_governance (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_id UUID REFERENCES public.strategic_partners(id),
  asset_type TEXT NOT NULL, -- logo, name, color, tagline, domain
  asset_name TEXT NOT NULL,
  usage_permission TEXT NOT NULL DEFAULT 'pending', -- pending, approved, denied, revoked
  usage_scope TEXT, -- website, marketing, product, all
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  denied_reason TEXT,
  expiry_date DATE,
  usage_guidelines TEXT,
  co_marketing_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.brand_governance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only brand_governance" ON public.brand_governance
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- 4. Partner Default Protection Fund
CREATE TABLE public.partner_protection_fund (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  partner_id UUID REFERENCES public.strategic_partners(id),
  fund_type TEXT NOT NULL, -- default_protection, volatility_buffer, penalty_reserve
  target_amount NUMERIC(14,2) NOT NULL,
  current_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'HUF',
  contribution_percentage NUMERIC(5,2), -- % of revenue auto-allocated
  last_contribution_at TIMESTAMPTZ,
  last_withdrawal_at TIMESTAMPTZ,
  withdrawal_requires_approval BOOLEAN DEFAULT true,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.partner_protection_fund ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only partner_protection_fund" ON public.partner_protection_fund
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- 5. Regulatory Compliance Registry
CREATE TABLE public.compliance_certification_registry (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  certification_type TEXT NOT NULL, -- iso27001, soc2, pci_dss, gdpr, psd2, basel_iii, eba
  certification_name TEXT NOT NULL,
  issuing_body TEXT,
  certificate_number TEXT,
  jurisdiction TEXT DEFAULT 'EU',
  status TEXT NOT NULL DEFAULT 'in_progress', -- in_progress, obtained, expired, revoked
  obtained_date DATE,
  expiry_date DATE,
  renewal_date DATE,
  evidence_hash TEXT,
  storage_path TEXT,
  audit_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.compliance_certification_registry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only compliance_certification_registry" ON public.compliance_certification_registry
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  ));

-- Indexes
CREATE INDEX idx_legal_contracts_partner ON public.legal_contract_registry(partner_id, status);
CREATE INDEX idx_legal_contracts_expiry ON public.legal_contract_registry(expiration_date);
CREATE INDEX idx_liability_active ON public.liability_cap_policies(is_active, partner_id);
CREATE INDEX idx_brand_governance_partner ON public.brand_governance(partner_id, usage_permission);
CREATE INDEX idx_protection_fund_partner ON public.partner_protection_fund(partner_id, status);
CREATE INDEX idx_compliance_cert_status ON public.compliance_certification_registry(status, expiry_date);

-- Triggers
CREATE TRIGGER update_legal_contract_registry_updated_at BEFORE UPDATE ON public.legal_contract_registry
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_liability_cap_policies_updated_at BEFORE UPDATE ON public.liability_cap_policies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_brand_governance_updated_at BEFORE UPDATE ON public.brand_governance
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_partner_protection_fund_updated_at BEFORE UPDATE ON public.partner_protection_fund
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_compliance_certification_registry_updated_at BEFORE UPDATE ON public.compliance_certification_registry
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
