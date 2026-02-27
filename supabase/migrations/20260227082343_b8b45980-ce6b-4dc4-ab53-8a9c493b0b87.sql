
-- Legal Evidence Chain (litigation-grade audit proof)
CREATE TABLE IF NOT EXISTS public.legal_evidence_chain (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID,
  previous_hash TEXT,
  current_hash TEXT NOT NULL,
  stored_by UUID,
  action_type TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.legal_evidence_chain ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage evidence chain" ON public.legal_evidence_chain FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Partner Exposure Limits (operational safety)
CREATE TABLE IF NOT EXISTS public.partner_exposure_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES public.strategic_partners(id) ON DELETE CASCADE,
  max_daily_volume NUMERIC,
  max_monthly_volume NUMERIC,
  max_api_calls INTEGER,
  current_daily_usage NUMERIC DEFAULT 0,
  current_monthly_usage NUMERIC DEFAULT 0,
  enforcement_action TEXT DEFAULT 'throttle',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.partner_exposure_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage exposure limits" ON public.partner_exposure_limits FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Partner Compliance Scorecard (audit readiness)
CREATE TABLE IF NOT EXISTS public.partner_compliance_scorecard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES public.strategic_partners(id) ON DELETE CASCADE,
  legal_score NUMERIC(5,4),
  regulatory_score NUMERIC(5,4),
  operational_score NUMERIC(5,4),
  overall_readiness_score NUMERIC(5,4),
  assessed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.partner_compliance_scorecard ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage compliance scorecard" ON public.partner_compliance_scorecard FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Add confidentiality flag to partnership registry
ALTER TABLE public.legal_partnership_registry
  ADD COLUMN IF NOT EXISTS commercial_terms_confidential BOOLEAN DEFAULT true;

-- Add liability breakdown to liability_protection_policies
ALTER TABLE public.liability_protection_policies
  ADD COLUMN IF NOT EXISTS operational_sla_liability JSONB,
  ADD COLUMN IF NOT EXISTS cyber_breach_liability JSONB,
  ADD COLUMN IF NOT EXISTS regulatory_penalty_liability JSONB;
