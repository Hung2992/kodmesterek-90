
-- =====================================================
-- BANK-GRADE COMPLIANCE HARDENING: Phase 3.1 Final
-- =====================================================

-- 1. Execution Proof Ledger — what actually happened vs what was allowed
CREATE TABLE IF NOT EXISTS public.execution_proof_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  safety_contract_id UUID NOT NULL REFERENCES public.execution_safety_contracts(id),
  allowed_actions_hash TEXT NOT NULL,
  executed_actions_hash TEXT NOT NULL,
  outcome_delta_hash TEXT NOT NULL,
  compliance_verification_score NUMERIC NOT NULL DEFAULT 0, -- 0-1
  deviation_detected BOOLEAN NOT NULL DEFAULT false,
  deviation_details JSONB,
  pre_execution_state_hash TEXT,
  post_execution_state_hash TEXT,
  execution_duration_ms INTEGER,
  resource_consumption JSONB DEFAULT '{}',
  verified_by UUID,
  verified_at TIMESTAMPTZ,
  verification_method TEXT DEFAULT 'automated', -- automated, manual, dual_verification
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.execution_proof_ledger ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access execution_proof_ledger"
  ON public.execution_proof_ledger FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- 2. Compliance Emergency Controls — regulatory kill switches
CREATE TABLE IF NOT EXISTS public.compliance_emergency_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  control_type TEXT NOT NULL, -- global_halt, region_halt, model_family_halt, agent_halt, settlement_halt
  scope TEXT NOT NULL DEFAULT 'global', -- global, region, model_family, agent_type, corridor
  scope_identifier TEXT, -- e.g., region code, model family name
  is_active BOOLEAN NOT NULL DEFAULT false,
  activated_at TIMESTAMPTZ,
  activated_by UUID,
  activation_reason TEXT NOT NULL DEFAULT '',
  regulatory_override BOOLEAN DEFAULT false,
  regulatory_authority TEXT, -- e.g., ECB, EBA, BaFin
  deactivated_at TIMESTAMPTZ,
  deactivated_by UUID,
  deactivation_reason TEXT,
  auto_deactivate_at TIMESTAMPTZ, -- optional expiry
  affected_systems TEXT[] DEFAULT '{}',
  impact_assessment JSONB DEFAULT '{}',
  audit_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.compliance_emergency_controls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access compliance_emergency_controls"
  ON public.compliance_emergency_controls FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- 3. Evidence Artifacts — litigation-grade proof storage
CREATE TABLE IF NOT EXISTS public.compliance_evidence_artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artifact_type TEXT NOT NULL, -- simulation_proof, reasoning_snapshot, decision_trace, audit_document, model_validation, fairness_report
  related_entity_type TEXT NOT NULL, -- execution_safety_contract, model_governance_review, regulatory_report, adversarial_simulation
  related_entity_id UUID NOT NULL,
  artifact_data JSONB NOT NULL DEFAULT '{}',
  artifact_hash TEXT NOT NULL,
  storage_path TEXT, -- for large artifacts stored in object storage
  file_size_bytes BIGINT,
  mime_type TEXT,
  chain_of_custody JSONB DEFAULT '[]', -- who accessed, when
  retention_policy TEXT NOT NULL DEFAULT 'regulatory_7y', -- regulatory_7y, regulatory_10y, permanent, custom
  retention_expires_at TIMESTAMPTZ,
  classification TEXT NOT NULL DEFAULT 'internal', -- public, internal, confidential, restricted
  legal_hold BOOLEAN DEFAULT false,
  legal_hold_reason TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.compliance_evidence_artifacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access compliance_evidence_artifacts"
  ON public.compliance_evidence_artifacts FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- 4. Compliance Execution Tokens — prevent replay attacks
CREATE TABLE IF NOT EXISTS public.compliance_execution_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash TEXT NOT NULL UNIQUE,
  decision_id UUID NOT NULL,
  decision_type TEXT NOT NULL, -- safety_contract, governance_vote, emergency_control
  approved_by UUID NOT NULL,
  risk_score_at_approval NUMERIC NOT NULL DEFAULT 0,
  execution_scope_hash TEXT NOT NULL, -- hash of what this token authorizes
  max_executions INTEGER NOT NULL DEFAULT 1,
  executions_used INTEGER NOT NULL DEFAULT 0,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  revoked_by UUID,
  revocation_reason TEXT,
  last_used_at TIMESTAMPTZ,
  ip_restrictions TEXT[], -- optional IP whitelist
  is_active BOOLEAN NOT NULL DEFAULT true
);

ALTER TABLE public.compliance_execution_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access compliance_execution_tokens"
  ON public.compliance_execution_tokens FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- 5. AI Fairness Metrics — EU AI Act bias monitoring
CREATE TABLE IF NOT EXISTS public.ai_fairness_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id UUID NOT NULL REFERENCES public.ml_model_registry(id),
  evaluation_period_start TIMESTAMPTZ NOT NULL,
  evaluation_period_end TIMESTAMPTZ NOT NULL,
  demographic_parity_score NUMERIC, -- 0-1
  equal_opportunity_score NUMERIC,
  equalized_odds_score NUMERIC,
  disparate_impact_ratio NUMERIC,
  individual_fairness_score NUMERIC,
  group_fairness_scores JSONB DEFAULT '{}', -- per-group breakdown
  protected_attributes_tested TEXT[] DEFAULT '{}',
  sample_size INTEGER,
  statistical_significance NUMERIC,
  bias_detected BOOLEAN DEFAULT false,
  bias_severity TEXT, -- none, low, medium, high, critical
  remediation_applied BOOLEAN DEFAULT false,
  remediation_details JSONB,
  regulatory_threshold_met BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_fairness_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access ai_fairness_metrics"
  ON public.ai_fairness_metrics FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- =====================================================
-- INDEXES
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_proof_ledger_contract ON public.execution_proof_ledger(safety_contract_id);
CREATE INDEX IF NOT EXISTS idx_emergency_controls_active ON public.compliance_emergency_controls(is_active, control_type);
CREATE INDEX IF NOT EXISTS idx_evidence_artifacts_entity ON public.compliance_evidence_artifacts(related_entity_type, related_entity_id);
CREATE INDEX IF NOT EXISTS idx_execution_tokens_hash ON public.compliance_execution_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_execution_tokens_active ON public.compliance_execution_tokens(is_active, expires_at);
CREATE INDEX IF NOT EXISTS idx_fairness_metrics_model ON public.ai_fairness_metrics(model_id);
