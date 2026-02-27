
-- Legal Partnership Registry
CREATE TABLE IF NOT EXISTS public.legal_partnership_registry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_name TEXT,
  partnership_status TEXT NOT NULL DEFAULT 'negotiation',
  legal_entity_country TEXT,
  contract_reference TEXT,
  revenue_share_percentage NUMERIC(5,2),
  equity_percentage NUMERIC(5,2),
  liability_cap_amount NUMERIC(14,2),
  liability_currency TEXT DEFAULT 'HUF',
  regulatory_approval_status TEXT DEFAULT 'not_required',
  regulatory_notes TEXT,
  contract_document_hash TEXT,
  effective_start_date DATE,
  effective_end_date DATE,
  audit_trail JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.legal_partnership_registry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage partnership registry" ON public.legal_partnership_registry FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Brand Usage Permissions
CREATE TABLE IF NOT EXISTS public.brand_usage_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_text TEXT NOT NULL,
  allowed_usage_context TEXT[],
  requires_legal_approval BOOLEAN DEFAULT true,
  approval_status TEXT DEFAULT 'pending',
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.brand_usage_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage brand permissions" ON public.brand_usage_permissions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Data Room Documents
CREATE TABLE IF NOT EXISTS public.data_room_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_type TEXT NOT NULL,
  document_name TEXT NOT NULL,
  storage_uri TEXT NOT NULL,
  document_hash TEXT NOT NULL,
  classification_level TEXT DEFAULT 'confidential',
  legal_hold BOOLEAN DEFAULT false,
  retention_policy TEXT DEFAULT 'regulatory_7y',
  verified_by UUID,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.data_room_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage data room" ON public.data_room_documents FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Liability Protection Policies
CREATE TABLE IF NOT EXISTS public.liability_protection_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_name TEXT NOT NULL,
  max_liability_amount NUMERIC(14,2),
  liability_scope TEXT,
  compensation_rule JSONB,
  force_majeure_clause TEXT,
  regulatory_framework TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.liability_protection_policies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage liability policies" ON public.liability_protection_policies FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Legal Contract Versions (amendment history)
CREATE TABLE IF NOT EXISTS public.legal_contract_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID REFERENCES public.legal_contract_registry(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  change_summary TEXT,
  contract_hash TEXT NOT NULL,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.legal_contract_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage contract versions" ON public.legal_contract_versions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Legal Consents (GDPR)
CREATE TABLE IF NOT EXISTS public.legal_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID,
  consent_type TEXT,
  consent_scope TEXT,
  consent_version TEXT,
  consent_given BOOLEAN,
  consent_evidence_hash TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.legal_consents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage consents" ON public.legal_consents FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Partner Risk Rating
CREATE TABLE IF NOT EXISTS public.partner_risk_rating (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES public.strategic_partners(id) ON DELETE CASCADE,
  credit_risk_score NUMERIC(5,4),
  operational_risk_score NUMERIC(5,4),
  compliance_risk_score NUMERIC(5,4),
  overall_risk_rating TEXT,
  last_assessed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.partner_risk_rating ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage partner risk" ON public.partner_risk_rating FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Legal Dispute Registry
CREATE TABLE IF NOT EXISTS public.legal_dispute_registry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID REFERENCES public.legal_contract_registry(id) ON DELETE SET NULL,
  dispute_type TEXT,
  dispute_status TEXT DEFAULT 'open',
  reported_by UUID,
  counterparty_response TEXT,
  evidence_refs JSONB,
  resolution_agreement_hash TEXT,
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.legal_dispute_registry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage disputes" ON public.legal_dispute_registry FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Regulatory Notifications
CREATE TABLE IF NOT EXISTS public.regulatory_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regulator TEXT,
  notification_type TEXT,
  submission_hash TEXT,
  response_hash TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.regulatory_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage regulatory notifications" ON public.regulatory_notifications FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Partner Reputation Index
CREATE TABLE IF NOT EXISTS public.partner_reputation_index (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES public.strategic_partners(id) ON DELETE CASCADE,
  financial_stability_score NUMERIC(5,4),
  operational_reliability_score NUMERIC(5,4),
  compliance_score NUMERIC(5,4),
  overall_index NUMERIC(5,4),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.partner_reputation_index ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage reputation index" ON public.partner_reputation_index FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
