
-- =====================================================
-- ENTERPRISE COMPLIANCE & HUMAN-IN-THE-LOOP ENFORCEMENT
-- =====================================================

-- Execution safety contracts: mandatory validation before any AI action hits production
CREATE TABLE IF NOT EXISTS public.execution_safety_contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_source TEXT NOT NULL, -- ai_control_action, agent_action, simulation_recommendation
  action_source_id UUID NOT NULL,
  safety_level TEXT NOT NULL DEFAULT 'standard', -- standard, elevated, critical, emergency
  requires_human_approval BOOLEAN NOT NULL DEFAULT true,
  requires_simulation_proof BOOLEAN NOT NULL DEFAULT true,
  requires_governance_vote BOOLEAN NOT NULL DEFAULT false,
  simulation_proof_id UUID REFERENCES public.ai_simulation_runs(id),
  governance_decision_id UUID,
  human_approver_id UUID,
  human_approved_at TIMESTAMPTZ,
  human_rejection_reason TEXT,
  risk_impact_assessment JSONB DEFAULT '{}',
  max_value_at_risk NUMERIC DEFAULT 0,
  rollback_plan JSONB DEFAULT '{}',
  rollback_executed BOOLEAN DEFAULT false,
  rollback_executed_at TIMESTAMPTZ,
  execution_deadline TIMESTAMPTZ,
  audit_proof_hash TEXT,
  status TEXT NOT NULL DEFAULT 'pending_validation', -- pending_validation, pending_simulation, pending_human, pending_governance, approved, rejected, expired, executed, rolled_back
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.execution_safety_contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access execution_safety_contracts"
  ON public.execution_safety_contracts FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Model governance audit pipeline
CREATE TABLE IF NOT EXISTS public.model_governance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id UUID NOT NULL REFERENCES public.ml_model_registry(id),
  review_type TEXT NOT NULL, -- initial_approval, periodic_review, drift_triggered, incident_review, regulatory_audit
  reviewer_id UUID,
  reviewer_role TEXT, -- model_risk_officer, chief_risk_officer, regulator, external_auditor
  review_status TEXT NOT NULL DEFAULT 'pending', -- pending, in_review, approved, conditionally_approved, rejected, suspended
  review_checklist JSONB DEFAULT '{}',
  performance_assessment JSONB DEFAULT '{}', -- accuracy, bias, stability, fairness metrics
  risk_assessment JSONB DEFAULT '{}',
  explainability_score NUMERIC, -- 0-1, EU AI Act compliance
  fairness_metrics JSONB DEFAULT '{}', -- demographic parity, equalized odds
  data_quality_assessment JSONB DEFAULT '{}',
  conditions TEXT[], -- conditions for conditional approval
  next_review_date TIMESTAMPTZ,
  regulatory_framework TEXT[], -- EU_AI_ACT, BASEL_III, EBA, SOC2
  review_notes TEXT,
  attachments JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

ALTER TABLE public.model_governance_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access model_governance_reviews"
  ON public.model_governance_reviews FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Regulatory reporting snapshots
CREATE TABLE IF NOT EXISTS public.regulatory_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_type TEXT NOT NULL, -- risk_exposure, model_performance, governance_decisions, adversarial_threats, settlement_health
  report_framework TEXT NOT NULL, -- EU_AI_ACT, BASEL_III, EBA_GUIDELINES, SOC2, ISO_27001, INTERNAL
  reporting_period_start TIMESTAMPTZ NOT NULL,
  reporting_period_end TIMESTAMPTZ NOT NULL,
  report_data JSONB NOT NULL DEFAULT '{}',
  summary JSONB DEFAULT '{}',
  risk_metrics JSONB DEFAULT '{}',
  model_inventory JSONB DEFAULT '{}', -- all active models with status
  governance_summary JSONB DEFAULT '{}', -- decisions made, overrides
  incident_summary JSONB DEFAULT '{}', -- adversarial events, failures
  compliance_status TEXT NOT NULL DEFAULT 'draft', -- draft, under_review, submitted, accepted, revision_required
  submitted_at TIMESTAMPTZ,
  submitted_by UUID,
  regulator_feedback JSONB,
  report_hash TEXT, -- integrity hash
  previous_report_id UUID REFERENCES public.regulatory_reports(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.regulatory_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access regulatory_reports"
  ON public.regulatory_reports FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Compliance policy engine: configurable rules for what requires approval
CREATE TABLE IF NOT EXISTS public.compliance_policy_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_name TEXT NOT NULL,
  rule_type TEXT NOT NULL, -- value_threshold, risk_threshold, model_type, action_type, time_based
  description TEXT,
  conditions JSONB NOT NULL DEFAULT '{}', -- when this rule triggers
  required_approvals INTEGER NOT NULL DEFAULT 1,
  required_roles TEXT[] NOT NULL DEFAULT '{"admin"}',
  escalation_timeout_minutes INTEGER DEFAULT 60,
  escalation_target_roles TEXT[] DEFAULT '{"super_admin"}',
  auto_reject_on_timeout BOOLEAN DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  priority INTEGER NOT NULL DEFAULT 100,
  regulatory_reference TEXT, -- e.g., "EU AI Act Art. 14"
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.compliance_policy_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access compliance_policy_rules"
  ON public.compliance_policy_rules FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- =====================================================
-- INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_safety_contracts_status ON public.execution_safety_contracts(status);
CREATE INDEX IF NOT EXISTS idx_safety_contracts_source ON public.execution_safety_contracts(action_source, action_source_id);
CREATE INDEX IF NOT EXISTS idx_model_gov_reviews_model ON public.model_governance_reviews(model_id);
CREATE INDEX IF NOT EXISTS idx_model_gov_reviews_status ON public.model_governance_reviews(review_status);
CREATE INDEX IF NOT EXISTS idx_regulatory_reports_type ON public.regulatory_reports(report_type, report_framework);
CREATE INDEX IF NOT EXISTS idx_compliance_rules_active ON public.compliance_policy_rules(is_active, priority);
