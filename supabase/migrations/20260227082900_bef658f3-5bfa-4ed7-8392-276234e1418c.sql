
-- Legal Document Chain Integrity (tamper-proof)
CREATE TABLE IF NOT EXISTS public.legal_document_chain (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID,
  previous_hash TEXT,
  current_hash TEXT NOT NULL,
  signed_by UUID,
  signature_algorithm TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.legal_document_chain ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage document chain" ON public.legal_document_chain FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Regulatory Intelligence Log
CREATE TABLE IF NOT EXISTS public.regulatory_intelligence_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regulator TEXT,
  interaction_type TEXT,
  message_hash TEXT,
  response_hash TEXT,
  sentiment_score NUMERIC,
  compliance_risk_flag BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.regulatory_intelligence_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage regulatory intelligence" ON public.regulatory_intelligence_log FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Compliance Decision Explainability (EU AI Act)
CREATE TABLE IF NOT EXISTS public.compliance_decision_explainability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_type TEXT,
  decision_id UUID,
  model_id UUID,
  explanation_graph_hash TEXT,
  regulatory_reference TEXT,
  human_validator_id UUID,
  validation_status TEXT DEFAULT 'pending',
  audit_evidence_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.compliance_decision_explainability ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage explainability" ON public.compliance_decision_explainability FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Partner Financial Health Monitor
CREATE TABLE IF NOT EXISTS public.partner_financial_health_monitor (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES public.strategic_partners(id) ON DELETE CASCADE,
  cashflow_risk_score NUMERIC(5,4),
  default_probability NUMERIC(5,4),
  exposure_trend JSONB,
  alert_level TEXT,
  last_checked_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.partner_financial_health_monitor ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage health monitor" ON public.partner_financial_health_monitor FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Legal Contingency Execution Rules
CREATE TABLE IF NOT EXISTS public.legal_contingency_execution_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trigger_event TEXT NOT NULL,
  automatic_action TEXT NOT NULL,
  legal_approval_required BOOLEAN DEFAULT true,
  contingency_priority INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.legal_contingency_execution_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage contingency rules" ON public.legal_contingency_execution_rules FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Partner Compliance Exposure (operational control)
CREATE TABLE IF NOT EXISTS public.partner_compliance_exposure (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES public.strategic_partners(id) ON DELETE CASCADE,
  max_api_requests INTEGER,
  max_transaction_volume NUMERIC,
  current_usage JSONB DEFAULT '{}',
  breach_action TEXT DEFAULT 'throttle',
  adaptive_limit_config JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.partner_compliance_exposure ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage compliance exposure" ON public.partner_compliance_exposure FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Add risk weighting to scorecard
ALTER TABLE public.partner_compliance_scorecard
  ADD COLUMN IF NOT EXISTS regulatory_weight NUMERIC(3,2) DEFAULT 0.30,
  ADD COLUMN IF NOT EXISTS operational_weight NUMERIC(3,2) DEFAULT 0.25,
  ADD COLUMN IF NOT EXISTS financial_weight NUMERIC(3,2) DEFAULT 0.25,
  ADD COLUMN IF NOT EXISTS reputation_weight NUMERIC(3,2) DEFAULT 0.20;

-- Add brand governance marketing compliance
ALTER TABLE public.brand_usage_permissions
  ADD COLUMN IF NOT EXISTS marketing_claim_validated BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS financial_claim_compliant BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS co_use_legal_workflow_status TEXT DEFAULT 'not_started';
