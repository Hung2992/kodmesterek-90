
-- =============================================
-- SOVEREIGN FINANCIAL CONTROL SYSTEM v2
-- 1. Sovereign Identity + Trust Governance
-- 2. Deterministic Financial Execution VM
-- 3. Graph Risk AI Prediction Engine
-- =============================================

-- ============================================
-- 1. SOVEREIGN IDENTITY + TRUST GOVERNANCE
-- ============================================

CREATE TABLE IF NOT EXISTS public.sovereign_identity_registry (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  identity_id TEXT NOT NULL UNIQUE,
  identity_type TEXT NOT NULL CHECK (identity_type IN ('individual','institution','agent','service','device','protocol')),
  legal_entity_name TEXT,
  jurisdiction TEXT NOT NULL,
  registration_authority TEXT,
  registration_number TEXT,
  lei_code TEXT,
  did_document JSONB DEFAULT '{}'::jsonb,
  public_keys JSONB DEFAULT '[]'::jsonb,
  verification_level TEXT DEFAULT 'basic' CHECK (verification_level IN ('basic','standard','enhanced','sovereign')),
  kyc_status TEXT DEFAULT 'pending' CHECK (kyc_status IN ('pending','in_progress','verified','rejected','expired','suspended')),
  kyc_provider TEXT,
  kyc_verified_at TIMESTAMPTZ,
  kyc_expires_at TIMESTAMPTZ,
  aml_risk_score NUMERIC(5,4),
  sanctions_check_status TEXT DEFAULT 'pending' CHECK (sanctions_check_status IN ('pending','clear','flagged','blocked')),
  sanctions_checked_at TIMESTAMPTZ,
  pep_status BOOLEAN DEFAULT false,
  trust_score NUMERIC(5,4) DEFAULT 0.5,
  trust_score_factors JSONB DEFAULT '{}'::jsonb,
  reputation_history JSONB DEFAULT '[]'::jsonb,
  credential_chain JSONB DEFAULT '[]'::jsonb,
  delegated_authorities JSONB DEFAULT '[]'::jsonb,
  consent_records JSONB DEFAULT '[]'::jsonb,
  data_residency_zone TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','suspended','revoked','archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_identity_type ON public.sovereign_identity_registry(identity_type);
CREATE INDEX IF NOT EXISTS idx_identity_kyc ON public.sovereign_identity_registry(kyc_status);
CREATE INDEX IF NOT EXISTS idx_identity_trust ON public.sovereign_identity_registry(trust_score);

CREATE TABLE IF NOT EXISTS public.trust_governance_policies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  policy_name TEXT NOT NULL,
  policy_type TEXT NOT NULL CHECK (policy_type IN ('access_control','delegation','consent','data_sovereignty','cross_border','regulatory_boundary','trust_threshold')),
  governing_jurisdiction TEXT NOT NULL,
  regulatory_framework TEXT,
  policy_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
  trust_requirements JSONB DEFAULT '{}'::jsonb,
  minimum_trust_score NUMERIC(5,4) DEFAULT 0.0,
  required_verification_level TEXT DEFAULT 'basic',
  required_credentials TEXT[] DEFAULT '{}',
  delegation_depth_limit INTEGER DEFAULT 3,
  temporal_constraints JSONB DEFAULT '{}'::jsonb,
  geographic_constraints JSONB DEFAULT '{}'::jsonb,
  conflict_resolution_strategy TEXT DEFAULT 'most_restrictive' CHECK (conflict_resolution_strategy IN ('most_restrictive','most_permissive','priority_based','consensus')),
  enforcement_mode TEXT DEFAULT 'enforce' CHECK (enforcement_mode IN ('monitor','warn','enforce','block')),
  exceptions JSONB DEFAULT '[]'::jsonb,
  version INTEGER DEFAULT 1,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  effective_until TIMESTAMPTZ,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- 2. DETERMINISTIC FINANCIAL EXECUTION VM
-- ============================================

CREATE TABLE IF NOT EXISTS public.financial_execution_vm (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  execution_id TEXT NOT NULL UNIQUE,
  vm_type TEXT NOT NULL CHECK (vm_type IN ('settlement','payment','compliance','risk_control','treasury','clearing')),
  instruction_set JSONB NOT NULL DEFAULT '[]'::jsonb,
  program_counter INTEGER DEFAULT 0,
  execution_stack JSONB DEFAULT '[]'::jsonb,
  memory_state JSONB DEFAULT '{}'::jsonb,
  registers JSONB DEFAULT '{}'::jsonb,
  input_events TEXT[] DEFAULT '{}',
  output_effects JSONB DEFAULT '[]'::jsonb,
  gas_limit INTEGER DEFAULT 100000,
  gas_used INTEGER DEFAULT 0,
  deterministic_seed TEXT,
  replay_proof JSONB DEFAULT '{}'::jsonb,
  execution_trace JSONB DEFAULT '[]'::jsonb,
  breakpoints JSONB DEFAULT '[]'::jsonb,
  pre_conditions JSONB DEFAULT '[]'::jsonb,
  post_conditions JSONB DEFAULT '[]'::jsonb,
  invariants JSONB DEFAULT '[]'::jsonb,
  formal_verification_status TEXT DEFAULT 'unverified' CHECK (formal_verification_status IN ('unverified','pending','verified','failed','partial')),
  verification_proof JSONB DEFAULT '{}'::jsonb,
  safety_assertions JSONB DEFAULT '[]'::jsonb,
  liveness_assertions JSONB DEFAULT '[]'::jsonb,
  rollback_checkpoint JSONB DEFAULT '{}'::jsonb,
  parent_execution_id TEXT,
  child_execution_ids TEXT[] DEFAULT '{}',
  isolation_level TEXT DEFAULT 'serializable' CHECK (isolation_level IN ('read_committed','repeatable_read','serializable','snapshot')),
  timeout_ms INTEGER DEFAULT 30000,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  execution_duration_ms INTEGER,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','loading','executing','paused','completed','failed','rolled_back','timeout')),
  error_code TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_exec_vm_status ON public.financial_execution_vm(status);
CREATE INDEX IF NOT EXISTS idx_exec_vm_type ON public.financial_execution_vm(vm_type);

CREATE TABLE IF NOT EXISTS public.execution_consensus_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  consensus_round TEXT NOT NULL,
  execution_id TEXT NOT NULL,
  participant_votes JSONB NOT NULL DEFAULT '[]'::jsonb,
  quorum_threshold NUMERIC(5,4) DEFAULT 0.67,
  votes_received INTEGER DEFAULT 0,
  votes_required INTEGER DEFAULT 1,
  consensus_result TEXT CHECK (consensus_result IN ('pending','achieved','failed','timeout','split_brain')),
  ordering_proof JSONB DEFAULT '{}'::jsonb,
  deterministic_hash TEXT,
  replay_sequence_number BIGINT,
  conflict_detected BOOLEAN DEFAULT false,
  conflict_resolution JSONB DEFAULT '{}'::jsonb,
  finality_timestamp TIMESTAMPTZ,
  finality_proof_hash TEXT,
  byzantine_fault_detected BOOLEAN DEFAULT false,
  byzantine_evidence JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consensus_round ON public.execution_consensus_log(consensus_round);
CREATE INDEX IF NOT EXISTS idx_consensus_execution ON public.execution_consensus_log(execution_id);

-- ============================================
-- 3. GRAPH RISK AI PREDICTION ENGINE
-- ============================================

CREATE TABLE IF NOT EXISTS public.risk_graph_network (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  graph_id TEXT NOT NULL UNIQUE,
  graph_type TEXT NOT NULL CHECK (graph_type IN ('counterparty','contagion','liquidity_flow','settlement_dependency','regulatory_exposure','supply_chain')),
  nodes JSONB NOT NULL DEFAULT '[]'::jsonb,
  edges JSONB NOT NULL DEFAULT '[]'::jsonb,
  node_count INTEGER DEFAULT 0,
  edge_count INTEGER DEFAULT 0,
  graph_density NUMERIC(10,8),
  avg_clustering_coefficient NUMERIC(10,8),
  diameter INTEGER,
  avg_path_length NUMERIC(10,4),
  centrality_scores JSONB DEFAULT '{}'::jsonb,
  community_detection JSONB DEFAULT '{}'::jsonb,
  hub_nodes TEXT[] DEFAULT '{}',
  bridge_nodes TEXT[] DEFAULT '{}',
  critical_paths JSONB DEFAULT '[]'::jsonb,
  vulnerability_hotspots JSONB DEFAULT '[]'::jsonb,
  cascade_simulation_results JSONB DEFAULT '{}'::jsonb,
  stress_propagation_model JSONB DEFAULT '{}'::jsonb,
  temporal_evolution JSONB DEFAULT '[]'::jsonb,
  embedding_model TEXT,
  node_embeddings JSONB DEFAULT '{}'::jsonb,
  link_prediction_scores JSONB DEFAULT '{}'::jsonb,
  anomaly_scores JSONB DEFAULT '{}'::jsonb,
  gnn_model_version TEXT,
  gnn_training_metrics JSONB DEFAULT '{}'::jsonb,
  last_computed_at TIMESTAMPTZ,
  computation_duration_ms INTEGER,
  snapshot_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_risk_graph_type ON public.risk_graph_network(graph_type);
CREATE INDEX IF NOT EXISTS idx_risk_graph_id ON public.risk_graph_network(graph_id);

CREATE TABLE IF NOT EXISTS public.predictive_risk_signals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  signal_id TEXT NOT NULL UNIQUE,
  signal_type TEXT NOT NULL CHECK (signal_type IN ('early_warning','anomaly','trend_reversal','regime_shift','contagion_alert','concentration_breach','liquidity_stress','model_drift','behavioral_deviation','geopolitical_shock')),
  source_graph_id TEXT,
  source_model TEXT NOT NULL,
  model_version TEXT NOT NULL,
  prediction_target TEXT NOT NULL,
  prediction_horizon_hours INTEGER NOT NULL,
  probability NUMERIC(5,4) NOT NULL,
  confidence_interval_lower NUMERIC(5,4),
  confidence_interval_upper NUMERIC(5,4),
  severity TEXT NOT NULL CHECK (severity IN ('info','low','medium','high','critical','systemic')),
  impact_estimate JSONB DEFAULT '{}'::jsonb,
  affected_entities TEXT[] DEFAULT '{}',
  causal_factors JSONB DEFAULT '[]'::jsonb,
  counterfactual_analysis JSONB DEFAULT '{}'::jsonb,
  recommended_actions JSONB DEFAULT '[]'::jsonb,
  feature_importance JSONB DEFAULT '{}'::jsonb,
  shap_values JSONB DEFAULT '{}'::jsonb,
  model_uncertainty NUMERIC(5,4),
  ensemble_agreement NUMERIC(5,4),
  backtesting_accuracy NUMERIC(5,4),
  false_positive_rate NUMERIC(5,4),
  acknowledged_at TIMESTAMPTZ,
  acknowledged_by TEXT,
  action_taken JSONB DEFAULT '{}'::jsonb,
  outcome_verified BOOLEAN DEFAULT false,
  outcome_accuracy NUMERIC(5,4),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pred_signal_type ON public.predictive_risk_signals(signal_type);
CREATE INDEX IF NOT EXISTS idx_pred_signal_severity ON public.predictive_risk_signals(severity);
CREATE INDEX IF NOT EXISTS idx_pred_signal_created ON public.predictive_risk_signals(created_at);

-- ============================================
-- RLS: Admin-only for all new tables
-- ============================================

ALTER TABLE public.sovereign_identity_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trust_governance_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_execution_vm ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.execution_consensus_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_graph_network ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictive_risk_signals ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Admin full access on sovereign_identity_registry" ON public.sovereign_identity_registry FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on trust_governance_policies" ON public.trust_governance_policies FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on financial_execution_vm" ON public.financial_execution_vm FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on execution_consensus_log" ON public.execution_consensus_log FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on risk_graph_network" ON public.risk_graph_network FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full access on predictive_risk_signals" ON public.predictive_risk_signals FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
