
-- =============================================
-- FINANCIAL OS KERNEL: FULL SOVEREIGN STACK
-- Skip already existing tables, create only new ones
-- =============================================

-- Streaming Feature Compute: real-time feature pipeline
CREATE TABLE IF NOT EXISTS public.streaming_feature_compute (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pipeline_name TEXT NOT NULL,
  pipeline_version TEXT NOT NULL DEFAULT '1.0',
  source_stream TEXT NOT NULL,
  compute_type TEXT NOT NULL CHECK (compute_type IN ('windowed_aggregate','sliding_window','tumbling_window','session_window','continuous','micro_batch')),
  window_config JSONB DEFAULT '{}'::jsonb,
  aggregation_functions JSONB NOT NULL DEFAULT '[]'::jsonb,
  filter_expressions JSONB DEFAULT '[]'::jsonb,
  output_feature_names TEXT[] NOT NULL DEFAULT '{}',
  output_destination TEXT NOT NULL DEFAULT 'feature_store',
  materialization_config JSONB DEFAULT '{}'::jsonb,
  checkpoint_interval_ms INTEGER DEFAULT 5000,
  last_checkpoint_at TIMESTAMPTZ,
  last_checkpoint_offset BIGINT,
  watermark_delay_ms INTEGER DEFAULT 1000,
  late_event_policy TEXT DEFAULT 'drop' CHECK (late_event_policy IN ('drop','update','side_output')),
  parallelism INTEGER DEFAULT 1,
  backpressure_strategy TEXT DEFAULT 'block' CHECK (backpressure_strategy IN ('block','drop','buffer','sample')),
  buffer_size INTEGER DEFAULT 10000,
  metrics JSONB DEFAULT '{}'::jsonb,
  error_count INTEGER DEFAULT 0,
  last_error_at TIMESTAMPTZ,
  last_error_message TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','paused','draining','failed','stopped')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Real-time Policy Decision Engine
CREATE TABLE IF NOT EXISTS public.realtime_policy_decisions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  decision_id TEXT NOT NULL UNIQUE,
  trigger_event_id TEXT,
  policy_ids TEXT[] NOT NULL DEFAULT '{}',
  evaluated_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
  decision_result TEXT NOT NULL CHECK (decision_result IN ('allow','block','escalate','defer','conditional_allow','rate_limit')),
  confidence NUMERIC(5,4) DEFAULT 0.0,
  risk_score NUMERIC(5,4) DEFAULT 0.0,
  latency_ms INTEGER,
  explanation JSONB DEFAULT '{}'::jsonb,
  conditions JSONB DEFAULT '[]'::jsonb,
  fallback_used BOOLEAN DEFAULT false,
  fallback_reason TEXT,
  override_by TEXT,
  override_reason TEXT,
  override_at TIMESTAMPTZ,
  execution_context JSONB DEFAULT '{}'::jsonb,
  audit_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_policy_decisions_result ON public.realtime_policy_decisions(decision_result);

-- Multi-Agent Economic Policy Optimizer
CREATE TABLE IF NOT EXISTS public.economic_policy_optimizer (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  optimizer_name TEXT NOT NULL,
  optimizer_type TEXT NOT NULL CHECK (optimizer_type IN ('monetary_policy','fiscal_policy','market_stability','systemic_risk','liquidity_optimization','credit_allocation')),
  agent_configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  objective_function JSONB NOT NULL DEFAULT '{}'::jsonb,
  constraints JSONB DEFAULT '[]'::jsonb,
  game_theory_model TEXT CHECK (game_theory_model IN ('nash_equilibrium','stackelberg','cooperative','evolutionary','mechanism_design','auction_theory')),
  equilibrium_state JSONB DEFAULT '{}'::jsonb,
  pareto_frontier JSONB DEFAULT '[]'::jsonb,
  welfare_function JSONB DEFAULT '{}'::jsonb,
  current_policy_params JSONB DEFAULT '{}'::jsonb,
  recommended_policy_params JSONB DEFAULT '{}'::jsonb,
  policy_delta JSONB DEFAULT '{}'::jsonb,
  convergence_metrics JSONB DEFAULT '{}'::jsonb,
  iteration_count INTEGER DEFAULT 0,
  max_iterations INTEGER DEFAULT 1000,
  convergence_threshold NUMERIC(10,8) DEFAULT 0.00001,
  has_converged BOOLEAN DEFAULT false,
  last_optimization_at TIMESTAMPTZ,
  optimization_duration_ms INTEGER,
  model_version TEXT DEFAULT '1.0',
  training_data_hash TEXT,
  validation_score NUMERIC(5,4),
  backtesting_results JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','training','optimizing','converged','failed','suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Monetary Policy Simulation Engine
CREATE TABLE IF NOT EXISTS public.monetary_policy_simulations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  simulation_name TEXT NOT NULL,
  simulation_type TEXT NOT NULL CHECK (simulation_type IN ('interest_rate_shock','quantitative_easing','credit_tightening','currency_intervention','reserve_requirement','forward_guidance')),
  base_scenario JSONB NOT NULL DEFAULT '{}'::jsonb,
  shock_parameters JSONB NOT NULL DEFAULT '{}'::jsonb,
  transmission_channels JSONB DEFAULT '[]'::jsonb,
  macro_variables JSONB DEFAULT '{}'::jsonb,
  market_reaction_model JSONB DEFAULT '{}'::jsonb,
  time_horizon_months INTEGER DEFAULT 12,
  monte_carlo_paths INTEGER DEFAULT 10000,
  confidence_intervals JSONB DEFAULT '{}'::jsonb,
  var_estimates JSONB DEFAULT '{}'::jsonb,
  cvar_estimates JSONB DEFAULT '{}'::jsonb,
  stress_test_results JSONB DEFAULT '{}'::jsonb,
  sensitivity_analysis JSONB DEFAULT '{}'::jsonb,
  scenario_outcomes JSONB DEFAULT '[]'::jsonb,
  optimal_response JSONB DEFAULT '{}'::jsonb,
  gdp_impact_estimate NUMERIC(10,4),
  inflation_impact_estimate NUMERIC(10,4),
  employment_impact_estimate NUMERIC(10,4),
  financial_stability_score NUMERIC(5,4),
  systemic_risk_delta NUMERIC(5,4),
  policy_recommendation JSONB DEFAULT '{}'::jsonb,
  peer_review_status TEXT DEFAULT 'pending' CHECK (peer_review_status IN ('pending','under_review','approved','rejected','revision_required')),
  reviewed_by TEXT,
  review_notes TEXT,
  completed_at TIMESTAMPTZ,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','running','completed','failed','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Systemic Risk Evolution Tracker
CREATE TABLE IF NOT EXISTS public.systemic_risk_evolution (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  risk_epoch TEXT NOT NULL,
  observation_timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  risk_topology JSONB NOT NULL DEFAULT '{}'::jsonb,
  contagion_graph JSONB DEFAULT '{}'::jsonb,
  concentration_metrics JSONB DEFAULT '{}'::jsonb,
  interconnectedness_score NUMERIC(5,4),
  herding_index NUMERIC(5,4),
  leverage_cycle_phase TEXT CHECK (leverage_cycle_phase IN ('expansion','peak','contraction','trough','recovery')),
  credit_gap NUMERIC(10,4),
  asset_bubble_probability NUMERIC(5,4),
  bank_stress_index NUMERIC(5,4),
  market_liquidity_index NUMERIC(5,4),
  cross_border_risk_score NUMERIC(5,4),
  regime_indicator TEXT CHECK (regime_indicator IN ('normal','stressed','crisis','recovery','structural_break')),
  regime_change_probability NUMERIC(5,4),
  early_warning_signals JSONB DEFAULT '[]'::jsonb,
  macro_prudential_buffer NUMERIC(10,4),
  countercyclical_capital_recommendation NUMERIC(5,4),
  policy_actions_taken JSONB DEFAULT '[]'::jsonb,
  forecast_accuracy_30d NUMERIC(5,4),
  forecast_accuracy_90d NUMERIC(5,4),
  model_ensemble_weights JSONB DEFAULT '{}'::jsonb,
  data_quality_score NUMERIC(5,4),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_systemic_risk_epoch ON public.systemic_risk_evolution(risk_epoch);
CREATE INDEX IF NOT EXISTS idx_systemic_risk_regime ON public.systemic_risk_evolution(regime_indicator);
CREATE INDEX IF NOT EXISTS idx_systemic_risk_timestamp ON public.systemic_risk_evolution(observation_timestamp);

-- Regulatory Reporting Automation
CREATE TABLE IF NOT EXISTS public.regulatory_reporting_automation (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  report_name TEXT NOT NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('basel_iii','basel_iv','mifid_ii','psd2','gdpr','aml_cft','emir','sftr','dora','ai_act','solvency_ii','ifrs9','cecl','fatca','crs')),
  jurisdiction TEXT NOT NULL,
  regulatory_body TEXT NOT NULL,
  reporting_frequency TEXT NOT NULL CHECK (reporting_frequency IN ('real_time','daily','weekly','monthly','quarterly','semi_annual','annual','ad_hoc','event_driven')),
  template_version TEXT NOT NULL DEFAULT '1.0',
  template_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
  data_sources JSONB NOT NULL DEFAULT '[]'::jsonb,
  extraction_queries JSONB DEFAULT '[]'::jsonb,
  transformation_rules JSONB DEFAULT '[]'::jsonb,
  validation_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
  validation_results JSONB DEFAULT '{}'::jsonb,
  generated_report JSONB DEFAULT '{}'::jsonb,
  report_format TEXT DEFAULT 'xbrl' CHECK (report_format IN ('xbrl','xml','json','csv','pdf','excel','iso20022')),
  submission_channel TEXT,
  submission_credentials_ref TEXT,
  submitted_at TIMESTAMPTZ,
  submission_reference TEXT,
  submission_status TEXT DEFAULT 'draft' CHECK (submission_status IN ('draft','generating','validating','ready','submitted','accepted','rejected','resubmission_required')),
  rejection_reasons JSONB DEFAULT '[]'::jsonb,
  deadline TIMESTAMPTZ,
  days_until_deadline INTEGER,
  is_late BOOLEAN DEFAULT false,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  sign_off_chain JSONB DEFAULT '[]'::jsonb,
  audit_trail JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reg_reporting_type ON public.regulatory_reporting_automation(report_type);
CREATE INDEX IF NOT EXISTS idx_reg_reporting_status ON public.regulatory_reporting_automation(submission_status);
CREATE INDEX IF NOT EXISTS idx_reg_reporting_deadline ON public.regulatory_reporting_automation(deadline);

-- Legal Audit Evidence Packaging
CREATE TABLE IF NOT EXISTS public.legal_audit_evidence (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  evidence_package_id TEXT NOT NULL UNIQUE,
  case_reference TEXT,
  evidence_type TEXT NOT NULL CHECK (evidence_type IN ('transaction_proof','compliance_attestation','audit_report','incident_report','risk_assessment','policy_document','consent_record','data_lineage','model_validation','fairness_audit')),
  classification TEXT DEFAULT 'confidential' CHECK (classification IN ('public','internal','confidential','restricted','top_secret')),
  jurisdiction TEXT NOT NULL,
  legal_framework TEXT NOT NULL,
  evidence_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  chain_of_custody JSONB NOT NULL DEFAULT '[]'::jsonb,
  integrity_hash TEXT NOT NULL,
  hash_algorithm TEXT DEFAULT 'sha-256',
  digital_signatures JSONB DEFAULT '[]'::jsonb,
  timestamp_authority TEXT,
  timestamp_token TEXT,
  non_repudiation_proof JSONB DEFAULT '{}'::jsonb,
  retention_period_years INTEGER DEFAULT 7,
  retention_expires_at TIMESTAMPTZ,
  legal_hold BOOLEAN DEFAULT false,
  legal_hold_reason TEXT,
  legal_hold_by TEXT,
  legal_hold_at TIMESTAMPTZ,
  access_log JSONB DEFAULT '[]'::jsonb,
  export_formats TEXT[] DEFAULT '{pdf,json}'::text[],
  last_verified_at TIMESTAMPTZ,
  verification_status TEXT DEFAULT 'unverified' CHECK (verification_status IN ('unverified','verified','tampered','expired','revoked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_legal_evidence_package ON public.legal_audit_evidence(evidence_package_id);
CREATE INDEX IF NOT EXISTS idx_legal_evidence_type ON public.legal_audit_evidence(evidence_type);
CREATE INDEX IF NOT EXISTS idx_legal_evidence_hold ON public.legal_audit_evidence(legal_hold) WHERE legal_hold = true;

-- Compliance Attestation Engine
CREATE TABLE IF NOT EXISTS public.compliance_attestation_engine (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  attestation_id TEXT NOT NULL UNIQUE,
  attestation_type TEXT NOT NULL CHECK (attestation_type IN ('soc2_type2','iso27001','pci_dss','gdpr_dpia','ai_act_conformity','basel_compliance','aml_program','sanctions_screening','model_risk','operational_resilience')),
  framework_version TEXT NOT NULL,
  scope_definition JSONB NOT NULL DEFAULT '{}'::jsonb,
  control_objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  control_activities JSONB NOT NULL DEFAULT '[]'::jsonb,
  evidence_references TEXT[] DEFAULT '{}',
  testing_procedures JSONB DEFAULT '[]'::jsonb,
  testing_results JSONB DEFAULT '{}'::jsonb,
  exceptions_found JSONB DEFAULT '[]'::jsonb,
  remediation_plans JSONB DEFAULT '[]'::jsonb,
  overall_opinion TEXT CHECK (overall_opinion IN ('unqualified','qualified','adverse','disclaimer','not_assessed')),
  opinion_basis TEXT,
  material_weaknesses JSONB DEFAULT '[]'::jsonb,
  significant_deficiencies JSONB DEFAULT '[]'::jsonb,
  management_response JSONB DEFAULT '{}'::jsonb,
  attestation_period_start TIMESTAMPTZ NOT NULL,
  attestation_period_end TIMESTAMPTZ NOT NULL,
  issued_by TEXT,
  issued_at TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  successor_attestation_id TEXT,
  is_current BOOLEAN DEFAULT true,
  distribution_list TEXT[] DEFAULT '{}',
  public_summary TEXT,
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('planning','in_progress','testing','review','issued','superseded','withdrawn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attestation_type ON public.compliance_attestation_engine(attestation_type);
CREATE INDEX IF NOT EXISTS idx_attestation_current ON public.compliance_attestation_engine(is_current) WHERE is_current = true;

-- ============================================
-- RLS for new tables only (skip existing ones)
-- ============================================

DO $$ BEGIN
  ALTER TABLE public.streaming_feature_compute ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.realtime_policy_decisions ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.economic_policy_optimizer ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.monetary_policy_simulations ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.systemic_risk_evolution ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.regulatory_reporting_automation ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.legal_audit_evidence ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.compliance_attestation_engine ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

-- Admin-only policies (using DROP IF EXISTS pattern)
DO $$ BEGIN
  CREATE POLICY "Admin full access on streaming_feature_compute" ON public.streaming_feature_compute FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on realtime_policy_decisions" ON public.realtime_policy_decisions FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on economic_policy_optimizer" ON public.economic_policy_optimizer FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on monetary_policy_simulations" ON public.monetary_policy_simulations FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on systemic_risk_evolution" ON public.systemic_risk_evolution FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on regulatory_reporting_automation" ON public.regulatory_reporting_automation FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on legal_audit_evidence" ON public.legal_audit_evidence FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on compliance_attestation_engine" ON public.compliance_attestation_engine FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
