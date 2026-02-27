
-- ============================================================
-- SOVEREIGN FINANCIAL OS KERNEL v7
-- LEGAL-ECONOMIC CONTRACT INTELLIGENCE LAYER
-- ============================================================

-- 1. Smart Legal Contract Engine
CREATE TABLE public.smart_legal_contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_name TEXT NOT NULL,
  contract_type TEXT NOT NULL DEFAULT 'financial_service_agreement',
  contract_class TEXT NOT NULL DEFAULT 'bilateral',
  template_id TEXT,
  template_version TEXT,
  governing_law TEXT NOT NULL DEFAULT 'EU',
  jurisdiction TEXT NOT NULL DEFAULT 'EU',
  dispute_forum TEXT DEFAULT 'arbitration',
  arbitration_rules TEXT DEFAULT 'ICC',
  parties JSONB NOT NULL DEFAULT '[]',
  party_roles JSONB DEFAULT '{}',
  counterparty_risk_scores JSONB DEFAULT '{}',
  terms_structured JSONB NOT NULL DEFAULT '{}',
  financial_terms JSONB DEFAULT '{}',
  payment_schedule JSONB DEFAULT '[]',
  performance_obligations JSONB DEFAULT '[]',
  conditions_precedent JSONB DEFAULT '[]',
  conditions_subsequent JSONB DEFAULT '[]',
  representations_warranties JSONB DEFAULT '[]',
  covenants JSONB DEFAULT '[]',
  events_of_default JSONB DEFAULT '[]',
  termination_triggers JSONB DEFAULT '[]',
  force_majeure_clause JSONB DEFAULT '{}',
  indemnification_terms JSONB DEFAULT '{}',
  liability_caps JSONB DEFAULT '{}',
  insurance_requirements JSONB DEFAULT '{}',
  confidentiality_terms JSONB DEFAULT '{}',
  data_protection_terms JSONB DEFAULT '{}',
  intellectual_property_terms JSONB DEFAULT '{}',
  amendment_procedure JSONB DEFAULT '{}',
  assignment_restrictions JSONB DEFAULT '{}',
  execution_logic JSONB DEFAULT '{}',
  automated_clauses JSONB DEFAULT '[]',
  manual_review_clauses JSONB DEFAULT '[]',
  compliance_checks JSONB DEFAULT '{}',
  regulatory_approvals_required TEXT[] DEFAULT '{}',
  regulatory_approvals_status JSONB DEFAULT '{}',
  risk_assessment JSONB DEFAULT '{}',
  risk_score NUMERIC DEFAULT 0.5,
  economic_value NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  total_obligations NUMERIC DEFAULT 0,
  fulfilled_obligations NUMERIC DEFAULT 0,
  breach_count INTEGER DEFAULT 0,
  last_breach_at TIMESTAMPTZ,
  breach_history JSONB DEFAULT '[]',
  dispute_count INTEGER DEFAULT 0,
  active_disputes JSONB DEFAULT '[]',
  negotiation_history JSONB DEFAULT '[]',
  version_history JSONB DEFAULT '[]',
  current_version TEXT DEFAULT '1.0',
  effective_date TIMESTAMPTZ,
  expiry_date TIMESTAMPTZ,
  auto_renewal BOOLEAN DEFAULT false,
  renewal_terms JSONB DEFAULT '{}',
  notice_period_days INTEGER DEFAULT 30,
  status TEXT DEFAULT 'draft',
  signed_at TIMESTAMPTZ,
  signed_by JSONB DEFAULT '[]',
  digital_signature_proofs JSONB DEFAULT '[]',
  legal_proof_chain_id UUID,
  audit_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.smart_legal_contracts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access smart_legal_contracts" ON public.smart_legal_contracts FOR ALL USING (true);

-- 2. Contract Execution Automaton
CREATE TABLE public.contract_execution_automaton (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID NOT NULL REFERENCES public.smart_legal_contracts(id),
  automaton_type TEXT NOT NULL DEFAULT 'obligation_tracker',
  clause_reference TEXT NOT NULL,
  clause_type TEXT NOT NULL DEFAULT 'payment',
  trigger_conditions JSONB NOT NULL DEFAULT '{}',
  trigger_evaluation_frequency TEXT DEFAULT 'daily',
  last_evaluated_at TIMESTAMPTZ,
  trigger_met BOOLEAN DEFAULT false,
  trigger_met_at TIMESTAMPTZ,
  action_type TEXT NOT NULL DEFAULT 'execute_payment',
  action_parameters JSONB DEFAULT '{}',
  action_result JSONB,
  pre_execution_checks JSONB DEFAULT '[]',
  all_checks_passed BOOLEAN,
  failed_checks JSONB DEFAULT '[]',
  requires_human_approval BOOLEAN DEFAULT true,
  approval_threshold_value NUMERIC,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  execution_vm_id UUID,
  execution_proof JSONB DEFAULT '{}',
  rollback_conditions JSONB DEFAULT '{}',
  rollback_executed BOOLEAN DEFAULT false,
  rollback_reason TEXT,
  penalty_applicable BOOLEAN DEFAULT false,
  penalty_amount NUMERIC DEFAULT 0,
  penalty_calculated_at TIMESTAMPTZ,
  grace_period_days INTEGER DEFAULT 0,
  grace_period_expires_at TIMESTAMPTZ,
  escalation_level INTEGER DEFAULT 0,
  escalation_chain JSONB DEFAULT '[]',
  notification_sent BOOLEAN DEFAULT false,
  notification_recipients JSONB DEFAULT '[]',
  compliance_validated BOOLEAN DEFAULT false,
  regulatory_report_generated BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'armed',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contract_execution_automaton ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access contract_execution_automaton" ON public.contract_execution_automaton FOR ALL USING (true);

-- 3. Cross-Jurisdiction Legal Reasoning
CREATE TABLE public.legal_reasoning_engine (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reasoning_name TEXT NOT NULL,
  reasoning_type TEXT NOT NULL DEFAULT 'conflict_of_laws',
  source_jurisdiction TEXT NOT NULL,
  target_jurisdiction TEXT NOT NULL,
  applicable_frameworks TEXT[] NOT NULL DEFAULT '{}',
  legal_question JSONB NOT NULL DEFAULT '{}',
  factual_matrix JSONB DEFAULT '{}',
  relevant_statutes JSONB DEFAULT '[]',
  relevant_case_law JSONB DEFAULT '[]',
  regulatory_guidance JSONB DEFAULT '[]',
  choice_of_law_analysis JSONB DEFAULT '{}',
  jurisdiction_comparison JSONB DEFAULT '{}',
  harmonization_opportunities JSONB DEFAULT '[]',
  conflict_points JSONB DEFAULT '[]',
  resolution_strategy JSONB DEFAULT '{}',
  risk_assessment JSONB DEFAULT '{}',
  compliance_gap_analysis JSONB DEFAULT '{}',
  remediation_recommendations JSONB DEFAULT '[]',
  opinion_summary TEXT,
  opinion_confidence NUMERIC DEFAULT 0.5,
  opinion_caveats JSONB DEFAULT '[]',
  review_status TEXT DEFAULT 'draft',
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  reviewer_notes TEXT,
  superseded_by UUID,
  ai_model_used TEXT,
  ai_model_version TEXT,
  reasoning_graph_id UUID,
  human_validated BOOLEAN DEFAULT false,
  validation_score NUMERIC,
  applicable_to_contracts UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.legal_reasoning_engine ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access legal_reasoning_engine" ON public.legal_reasoning_engine FOR ALL USING (true);

-- 4. Institutional Agreement Automation
CREATE TABLE public.institutional_agreement_automation (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agreement_type TEXT NOT NULL DEFAULT 'master_service_agreement',
  agreement_framework TEXT DEFAULT 'ISDA',
  framework_version TEXT,
  institution_a TEXT NOT NULL,
  institution_a_type TEXT DEFAULT 'bank',
  institution_a_lei TEXT,
  institution_b TEXT NOT NULL,
  institution_b_type TEXT DEFAULT 'bank',
  institution_b_lei TEXT,
  netting_agreement BOOLEAN DEFAULT false,
  netting_type TEXT DEFAULT 'close_out',
  csda_terms JSONB DEFAULT '{}',
  margin_terms JSONB DEFAULT '{}',
  initial_margin_methodology TEXT DEFAULT 'SIMM',
  variation_margin_frequency TEXT DEFAULT 'daily',
  collateral_eligibility JSONB DEFAULT '{}',
  haircut_schedule JSONB DEFAULT '{}',
  threshold_amounts JSONB DEFAULT '{}',
  minimum_transfer_amount NUMERIC DEFAULT 0,
  dispute_resolution_protocol JSONB DEFAULT '{}',
  operational_terms JSONB DEFAULT '{}',
  settlement_instructions JSONB DEFAULT '{}',
  confirmation_method TEXT DEFAULT 'electronic',
  trade_repository TEXT,
  reporting_obligations JSONB DEFAULT '{}',
  regulatory_capital_treatment JSONB DEFAULT '{}',
  credit_support_annex JSONB DEFAULT '{}',
  schedule_modifications JSONB DEFAULT '[]',
  protocol_adherences TEXT[] DEFAULT '{}',
  amendment_history JSONB DEFAULT '[]',
  total_notional_outstanding NUMERIC DEFAULT 0,
  total_mtm_exposure NUMERIC DEFAULT 0,
  collateral_posted NUMERIC DEFAULT 0,
  collateral_received NUMERIC DEFAULT 0,
  net_exposure NUMERIC DEFAULT 0,
  last_reconciliation_at TIMESTAMPTZ,
  reconciliation_status TEXT DEFAULT 'pending',
  auto_reconcile BOOLEAN DEFAULT true,
  contract_id UUID REFERENCES public.smart_legal_contracts(id),
  status TEXT DEFAULT 'negotiation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.institutional_agreement_automation ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access institutional_agreement_automation" ON public.institutional_agreement_automation FOR ALL USING (true);

-- 5. Regulatory Contract Intelligence
CREATE TABLE public.regulatory_contract_intelligence (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  regulation_name TEXT NOT NULL,
  regulation_type TEXT NOT NULL DEFAULT 'prudential',
  regulatory_body TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  regulation_reference TEXT,
  effective_date DATE,
  implementation_deadline DATE,
  transition_period_end DATE,
  requirements JSONB NOT NULL DEFAULT '[]',
  affected_contract_types TEXT[] DEFAULT '{}',
  affected_institutions TEXT[] DEFAULT '{}',
  impact_assessment JSONB DEFAULT '{}',
  compliance_cost_estimate NUMERIC DEFAULT 0,
  compliance_status TEXT DEFAULT 'gap_analysis',
  gap_analysis JSONB DEFAULT '{}',
  remediation_plan JSONB DEFAULT '[]',
  remediation_progress_pct NUMERIC DEFAULT 0,
  contract_amendment_requirements JSONB DEFAULT '[]',
  auto_amendment_possible BOOLEAN DEFAULT false,
  amendment_templates JSONB DEFAULT '[]',
  amended_contracts_count INTEGER DEFAULT 0,
  pending_amendments_count INTEGER DEFAULT 0,
  reporting_requirements JSONB DEFAULT '{}',
  reporting_frequency TEXT DEFAULT 'quarterly',
  last_report_submitted_at TIMESTAMPTZ,
  next_report_due TIMESTAMPTZ,
  regulatory_correspondence JSONB DEFAULT '[]',
  examination_findings JSONB DEFAULT '[]',
  consent_orders JSONB DEFAULT '[]',
  penalties_received NUMERIC DEFAULT 0,
  cross_border_implications JSONB DEFAULT '{}',
  equivalence_assessments JSONB DEFAULT '[]',
  ai_analysis JSONB DEFAULT '{}',
  ai_recommendations JSONB DEFAULT '[]',
  human_review_required BOOLEAN DEFAULT true,
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  priority TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'monitoring',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.regulatory_contract_intelligence ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access regulatory_contract_intelligence" ON public.regulatory_contract_intelligence FOR ALL USING (true);

-- 6. Contract Dispute Resolution Engine
CREATE TABLE public.contract_dispute_engine (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  dispute_name TEXT NOT NULL,
  dispute_type TEXT NOT NULL DEFAULT 'breach_of_contract',
  contract_id UUID REFERENCES public.smart_legal_contracts(id),
  clause_references TEXT[] DEFAULT '{}',
  claimant TEXT NOT NULL,
  claimant_type TEXT DEFAULT 'institution',
  respondent TEXT NOT NULL,
  respondent_type TEXT DEFAULT 'institution',
  claim_amount NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  claim_description JSONB NOT NULL DEFAULT '{}',
  evidence_submitted JSONB DEFAULT '[]',
  evidence_evaluated JSONB DEFAULT '[]',
  timeline JSONB DEFAULT '[]',
  resolution_method TEXT DEFAULT 'automated_arbitration',
  arbitration_rules TEXT DEFAULT 'ICC',
  arbitrator_agent_id UUID,
  human_arbitrator TEXT,
  mediation_attempted BOOLEAN DEFAULT false,
  mediation_outcome TEXT,
  ai_legal_analysis JSONB DEFAULT '{}',
  ai_recommended_outcome JSONB DEFAULT '{}',
  ai_confidence NUMERIC DEFAULT 0,
  precedent_cases JSONB DEFAULT '[]',
  legal_reasoning_id UUID REFERENCES public.legal_reasoning_engine(id),
  preliminary_decision JSONB DEFAULT '{}',
  final_decision JSONB DEFAULT '{}',
  decision_reasoning JSONB DEFAULT '{}',
  awarded_amount NUMERIC DEFAULT 0,
  interest_rate NUMERIC DEFAULT 0,
  costs_allocation JSONB DEFAULT '{}',
  enforcement_status TEXT DEFAULT 'not_applicable',
  enforcement_jurisdiction TEXT,
  appeal_filed BOOLEAN DEFAULT false,
  appeal_deadline TIMESTAMPTZ,
  settlement_offer JSONB,
  settlement_accepted BOOLEAN,
  reputation_impact JSONB DEFAULT '{}',
  lessons_learned JSONB DEFAULT '[]',
  policy_recommendations JSONB DEFAULT '[]',
  status TEXT DEFAULT 'filed',
  filed_at TIMESTAMPTZ DEFAULT now(),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contract_dispute_engine ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access contract_dispute_engine" ON public.contract_dispute_engine FOR ALL USING (true);

-- Indexes
CREATE INDEX idx_smart_contracts_type ON public.smart_legal_contracts(contract_type, status);
CREATE INDEX idx_smart_contracts_jurisdiction ON public.smart_legal_contracts(jurisdiction, governing_law);
CREATE INDEX idx_smart_contracts_parties ON public.smart_legal_contracts USING GIN (parties);
CREATE INDEX idx_smart_contracts_dates ON public.smart_legal_contracts(effective_date, expiry_date);
CREATE INDEX idx_contract_automaton_contract ON public.contract_execution_automaton(contract_id, status);
CREATE INDEX idx_contract_automaton_trigger ON public.contract_execution_automaton(trigger_met, status);
CREATE INDEX idx_legal_reasoning_jurisdictions ON public.legal_reasoning_engine(source_jurisdiction, target_jurisdiction);
CREATE INDEX idx_legal_reasoning_status ON public.legal_reasoning_engine(review_status, opinion_confidence DESC);
CREATE INDEX idx_institutional_agreement_type ON public.institutional_agreement_automation(agreement_type, status);
CREATE INDEX idx_institutional_agreement_parties ON public.institutional_agreement_automation(institution_a, institution_b);
CREATE INDEX idx_regulatory_contract_body ON public.regulatory_contract_intelligence(regulatory_body, jurisdiction);
CREATE INDEX idx_regulatory_contract_deadline ON public.regulatory_contract_intelligence(implementation_deadline, compliance_status);
CREATE INDEX idx_regulatory_contract_priority ON public.regulatory_contract_intelligence(priority, status);
CREATE INDEX idx_dispute_contract ON public.contract_dispute_engine(contract_id, status);
CREATE INDEX idx_dispute_parties ON public.contract_dispute_engine(claimant, respondent);
CREATE INDEX idx_dispute_resolution ON public.contract_dispute_engine(resolution_method, status);
