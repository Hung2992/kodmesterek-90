
-- =============================================
-- SOVEREIGN FINANCIAL OS KERNEL v3
-- 1. Sovereign State Ledger Layer
-- 2. Trust + Execution Fusion Layer
-- 3. Real-time Sovereign Intelligence Layer
-- =============================================

-- ============================================
-- 1. SOVEREIGN STATE LEDGER LAYER
-- ============================================

-- Immutable Financial State Checkpoint Ledger
CREATE TABLE IF NOT EXISTS public.sovereign_state_ledger (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  checkpoint_id TEXT NOT NULL UNIQUE,
  epoch_number BIGINT NOT NULL,
  sequence_number BIGINT GENERATED ALWAYS AS IDENTITY,
  ledger_type TEXT NOT NULL CHECK (ledger_type IN ('financial_state','execution_state','governance_state','risk_state','compliance_state','protocol_state')),
  state_root_hash TEXT NOT NULL,
  previous_state_hash TEXT,
  merkle_tree JSONB DEFAULT '{}'::jsonb,
  state_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  state_transitions JSONB DEFAULT '[]'::jsonb,
  transition_count INTEGER DEFAULT 0,
  affected_accounts TEXT[] DEFAULT '{}',
  affected_entities TEXT[] DEFAULT '{}',
  cumulative_hash TEXT NOT NULL,
  hash_algorithm TEXT DEFAULT 'sha-256',
  witness_signatures JSONB DEFAULT '[]'::jsonb,
  witness_count INTEGER DEFAULT 0,
  required_witnesses INTEGER DEFAULT 1,
  notarization_status TEXT DEFAULT 'pending' CHECK (notarization_status IN ('pending','partial','notarized','disputed','invalidated')),
  notarized_at TIMESTAMPTZ,
  legal_validity_jurisdiction TEXT,
  legal_non_repudiation_proof JSONB DEFAULT '{}'::jsonb,
  timestamp_authority TEXT,
  timestamp_token TEXT,
  immutability_proof JSONB DEFAULT '{}'::jsonb,
  cold_storage_ref TEXT,
  hot_state BOOLEAN DEFAULT true,
  retention_policy TEXT DEFAULT '7_years',
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_state_ledger_epoch ON public.sovereign_state_ledger(epoch_number);
CREATE INDEX IF NOT EXISTS idx_state_ledger_type ON public.sovereign_state_ledger(ledger_type);
CREATE INDEX IF NOT EXISTS idx_state_ledger_seq ON public.sovereign_state_ledger(sequence_number);
CREATE INDEX IF NOT EXISTS idx_state_ledger_hot ON public.sovereign_state_ledger(hot_state) WHERE hot_state = true;

-- Economic State Replay Engine
CREATE TABLE IF NOT EXISTS public.economic_state_replay (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  replay_id TEXT NOT NULL UNIQUE,
  replay_type TEXT NOT NULL CHECK (replay_type IN ('full_replay','partial_replay','point_in_time','range_replay','forensic_replay','audit_replay')),
  source_checkpoint_id TEXT,
  target_checkpoint_id TEXT,
  replay_from_epoch BIGINT,
  replay_to_epoch BIGINT,
  replay_from_timestamp TIMESTAMPTZ,
  replay_to_timestamp TIMESTAMPTZ,
  filter_criteria JSONB DEFAULT '{}'::jsonb,
  replay_speed NUMERIC(10,2) DEFAULT 1.0,
  deterministic_mode BOOLEAN DEFAULT true,
  state_at_start JSONB DEFAULT '{}'::jsonb,
  state_at_end JSONB DEFAULT '{}'::jsonb,
  state_divergence_detected BOOLEAN DEFAULT false,
  divergence_details JSONB DEFAULT '{}'::jsonb,
  events_replayed INTEGER DEFAULT 0,
  events_total INTEGER DEFAULT 0,
  transitions_verified INTEGER DEFAULT 0,
  hash_mismatches INTEGER DEFAULT 0,
  hash_mismatch_details JSONB DEFAULT '[]'::jsonb,
  integrity_score NUMERIC(5,4),
  forensic_findings JSONB DEFAULT '[]'::jsonb,
  legal_evidence_generated BOOLEAN DEFAULT false,
  evidence_package_ref TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  duration_ms INTEGER,
  initiated_by TEXT,
  purpose TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','initializing','replaying','verifying','completed','failed','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Legal Proof Blockchain Storage
CREATE TABLE IF NOT EXISTS public.legal_proof_chain (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  block_number BIGINT GENERATED ALWAYS AS IDENTITY,
  block_hash TEXT NOT NULL UNIQUE,
  previous_block_hash TEXT,
  proof_type TEXT NOT NULL CHECK (proof_type IN ('transaction_finality','state_checkpoint','governance_decision','compliance_attestation','identity_verification','execution_proof','audit_seal','dispute_resolution')),
  proof_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  proof_hash TEXT NOT NULL,
  nonce TEXT,
  difficulty INTEGER DEFAULT 0,
  validator_signatures JSONB NOT NULL DEFAULT '[]'::jsonb,
  validator_count INTEGER DEFAULT 0,
  consensus_method TEXT DEFAULT 'pbft' CHECK (consensus_method IN ('pbft','raft','paxos','bft','single_authority','multi_sig')),
  legal_framework TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  regulatory_ref TEXT,
  court_admissible BOOLEAN DEFAULT false,
  admissibility_standard TEXT,
  digital_seal JSONB DEFAULT '{}'::jsonb,
  timestamp_authority TEXT,
  qualified_timestamp TEXT,
  cross_chain_anchors JSONB DEFAULT '[]'::jsonb,
  ipfs_cid TEXT,
  archival_storage_ref TEXT,
  retention_years INTEGER DEFAULT 10,
  access_control_list JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_proof_chain_block ON public.legal_proof_chain(block_number);
CREATE INDEX IF NOT EXISTS idx_proof_chain_type ON public.legal_proof_chain(proof_type);
CREATE INDEX IF NOT EXISTS idx_proof_chain_hash ON public.legal_proof_chain(block_hash);

-- ============================================
-- 2. TRUST + EXECUTION FUSION LAYER
-- ============================================

-- Trust-Execution Bridge (connects identity → policy → VM → proof)
CREATE TABLE IF NOT EXISTS public.trust_execution_bridge (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bridge_session_id TEXT NOT NULL UNIQUE,
  identity_id TEXT NOT NULL,
  trust_score_at_execution NUMERIC(5,4),
  trust_policy_id TEXT,
  trust_policy_evaluation JSONB DEFAULT '{}'::jsonb,
  required_trust_level TEXT NOT NULL,
  actual_trust_level TEXT NOT NULL,
  trust_gap NUMERIC(5,4) DEFAULT 0.0,
  execution_vm_id TEXT,
  execution_authorized BOOLEAN DEFAULT false,
  authorization_method TEXT CHECK (authorization_method IN ('automatic','manual_approval','multi_sig','committee','escalated')),
  authorization_chain JSONB DEFAULT '[]'::jsonb,
  pre_execution_checks JSONB DEFAULT '[]'::jsonb,
  post_execution_verifications JSONB DEFAULT '[]'::jsonb,
  proof_ledger_ref TEXT,
  state_checkpoint_ref TEXT,
  compliance_checks_passed BOOLEAN DEFAULT false,
  compliance_evidence_refs TEXT[] DEFAULT '{}',
  sanctions_clearance BOOLEAN DEFAULT false,
  aml_clearance BOOLEAN DEFAULT false,
  cross_border_clearance BOOLEAN DEFAULT false,
  data_sovereignty_compliant BOOLEAN DEFAULT false,
  regulatory_notifications JSONB DEFAULT '[]'::jsonb,
  total_latency_ms INTEGER,
  trust_evaluation_ms INTEGER,
  policy_evaluation_ms INTEGER,
  execution_ms INTEGER,
  proof_generation_ms INTEGER,
  outcome TEXT CHECK (outcome IN ('success','failed','blocked','escalated','timeout','rolled_back')),
  failure_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bridge_identity ON public.trust_execution_bridge(identity_id);
CREATE INDEX IF NOT EXISTS idx_bridge_outcome ON public.trust_execution_bridge(outcome);

-- Governance Execution Protocol (orchestrates the full lifecycle)
CREATE TABLE IF NOT EXISTS public.governance_execution_protocol (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  protocol_id TEXT NOT NULL UNIQUE,
  protocol_type TEXT NOT NULL CHECK (protocol_type IN ('standard_execution','emergency_halt','governance_upgrade','policy_change','identity_action','dispute_resolution','crisis_response')),
  initiator_identity TEXT NOT NULL,
  governance_quorum_required NUMERIC(5,4) DEFAULT 0.67,
  governance_votes JSONB DEFAULT '[]'::jsonb,
  governance_result TEXT CHECK (governance_result IN ('pending','approved','rejected','abstained','emergency_override','timeout')),
  execution_plan JSONB NOT NULL DEFAULT '[]'::jsonb,
  execution_steps_completed INTEGER DEFAULT 0,
  execution_steps_total INTEGER DEFAULT 0,
  rollback_plan JSONB DEFAULT '[]'::jsonb,
  rollback_triggered BOOLEAN DEFAULT false,
  rollback_reason TEXT,
  affected_systems TEXT[] DEFAULT '{}',
  risk_assessment JSONB DEFAULT '{}'::jsonb,
  impact_analysis JSONB DEFAULT '{}'::jsonb,
  pre_conditions_met BOOLEAN DEFAULT false,
  post_conditions_verified BOOLEAN DEFAULT false,
  invariants_held BOOLEAN DEFAULT true,
  proof_chain_refs TEXT[] DEFAULT '{}',
  audit_evidence_refs TEXT[] DEFAULT '{}',
  notification_log JSONB DEFAULT '[]'::jsonb,
  escalation_path JSONB DEFAULT '[]'::jsonb,
  sla_deadline TIMESTAMPTZ,
  sla_breached BOOLEAN DEFAULT false,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  duration_ms INTEGER,
  status TEXT DEFAULT 'initiated' CHECK (status IN ('initiated','governance_review','approved','executing','verifying','completed','failed','rolled_back','halted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gov_exec_type ON public.governance_execution_protocol(protocol_type);
CREATE INDEX IF NOT EXISTS idx_gov_exec_status ON public.governance_execution_protocol(status);

-- ============================================
-- 3. REAL-TIME SOVEREIGN INTELLIGENCE LAYER
-- ============================================

-- Graph LLM Reasoning Engine
CREATE TABLE IF NOT EXISTS public.graph_llm_reasoning (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reasoning_id TEXT NOT NULL UNIQUE,
  reasoning_type TEXT NOT NULL CHECK (reasoning_type IN ('risk_explanation','anomaly_investigation','policy_recommendation','crisis_analysis','counterparty_assessment','regulatory_interpretation','market_regime_analysis')),
  input_graph_id TEXT,
  input_signals TEXT[] DEFAULT '{}',
  input_context JSONB NOT NULL DEFAULT '{}'::jsonb,
  llm_model TEXT NOT NULL,
  llm_model_version TEXT NOT NULL,
  prompt_template TEXT,
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  graph_context_nodes INTEGER DEFAULT 0,
  graph_context_edges INTEGER DEFAULT 0,
  graph_reasoning_steps JSONB DEFAULT '[]'::jsonb,
  causal_chain JSONB DEFAULT '[]'::jsonb,
  counterfactuals JSONB DEFAULT '[]'::jsonb,
  confidence NUMERIC(5,4),
  uncertainty_quantification JSONB DEFAULT '{}'::jsonb,
  reasoning_output JSONB NOT NULL DEFAULT '{}'::jsonb,
  recommendations JSONB DEFAULT '[]'::jsonb,
  risk_assessment JSONB DEFAULT '{}'::jsonb,
  human_review_required BOOLEAN DEFAULT false,
  human_review_status TEXT DEFAULT 'not_required' CHECK (human_review_status IN ('not_required','pending','approved','rejected','modified')),
  reviewed_by TEXT,
  review_notes TEXT,
  feedback_score NUMERIC(5,4),
  feedback_notes TEXT,
  hallucination_check_score NUMERIC(5,4),
  factual_grounding_refs TEXT[] DEFAULT '{}',
  latency_ms INTEGER,
  cost_usd NUMERIC(10,6),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_graph_llm_type ON public.graph_llm_reasoning(reasoning_type);

-- Crisis Early Warning Autopilot
CREATE TABLE IF NOT EXISTS public.crisis_early_warning (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  warning_id TEXT NOT NULL UNIQUE,
  crisis_type TEXT NOT NULL CHECK (crisis_type IN ('liquidity_crisis','credit_crisis','market_crash','systemic_contagion','operational_failure','cyber_attack','regulatory_action','geopolitical_shock','currency_crisis','sovereign_debt')),
  severity_level TEXT NOT NULL CHECK (severity_level IN ('watch','advisory','warning','alert','critical','emergency')),
  threat_probability NUMERIC(5,4) NOT NULL,
  time_to_impact_hours NUMERIC(10,2),
  affected_sectors TEXT[] DEFAULT '{}',
  affected_jurisdictions TEXT[] DEFAULT '{}',
  affected_counterparties TEXT[] DEFAULT '{}',
  leading_indicators JSONB NOT NULL DEFAULT '[]'::jsonb,
  indicator_convergence_score NUMERIC(5,4),
  historical_pattern_match JSONB DEFAULT '{}'::jsonb,
  pattern_similarity_score NUMERIC(5,4),
  contagion_risk_map JSONB DEFAULT '{}'::jsonb,
  transmission_channels JSONB DEFAULT '[]'::jsonb,
  estimated_financial_impact JSONB DEFAULT '{}'::jsonb,
  worst_case_scenario JSONB DEFAULT '{}'::jsonb,
  best_case_scenario JSONB DEFAULT '{}'::jsonb,
  recommended_actions JSONB NOT NULL DEFAULT '[]'::jsonb,
  automated_actions_taken JSONB DEFAULT '[]'::jsonb,
  autopilot_enabled BOOLEAN DEFAULT false,
  autopilot_actions_config JSONB DEFAULT '{}'::jsonb,
  circuit_breakers_triggered TEXT[] DEFAULT '{}',
  escalation_status TEXT DEFAULT 'none' CHECK (escalation_status IN ('none','level_1','level_2','level_3','board_level','regulator_notified')),
  escalated_to TEXT[] DEFAULT '{}',
  acknowledged_at TIMESTAMPTZ,
  acknowledged_by TEXT,
  resolved_at TIMESTAMPTZ,
  resolution_actions JSONB DEFAULT '[]'::jsonb,
  post_mortem JSONB DEFAULT '{}'::jsonb,
  false_positive BOOLEAN DEFAULT false,
  model_accuracy_feedback NUMERIC(5,4),
  status TEXT DEFAULT 'active' CHECK (status IN ('active','monitoring','escalated','mitigating','resolved','false_alarm','post_mortem')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_crisis_type ON public.crisis_early_warning(crisis_type);
CREATE INDEX IF NOT EXISTS idx_crisis_severity ON public.crisis_early_warning(severity_level);
CREATE INDEX IF NOT EXISTS idx_crisis_status ON public.crisis_early_warning(status);
CREATE INDEX IF NOT EXISTS idx_crisis_probability ON public.crisis_early_warning(threat_probability DESC);

-- Macro Policy Feedback Loop
CREATE TABLE IF NOT EXISTS public.macro_policy_feedback_loop (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  loop_id TEXT NOT NULL UNIQUE,
  policy_domain TEXT NOT NULL CHECK (policy_domain IN ('monetary','fiscal','prudential','market_stability','financial_inclusion','innovation','sustainability','cross_border')),
  observation_window_start TIMESTAMPTZ NOT NULL,
  observation_window_end TIMESTAMPTZ NOT NULL,
  policy_action_ref TEXT,
  policy_parameters_applied JSONB DEFAULT '{}'::jsonb,
  expected_outcomes JSONB NOT NULL DEFAULT '{}'::jsonb,
  actual_outcomes JSONB DEFAULT '{}'::jsonb,
  outcome_deviation JSONB DEFAULT '{}'::jsonb,
  deviation_significance NUMERIC(5,4),
  causal_attribution JSONB DEFAULT '{}'::jsonb,
  confounding_factors JSONB DEFAULT '[]'::jsonb,
  counterfactual_outcome JSONB DEFAULT '{}'::jsonb,
  treatment_effect_estimate JSONB DEFAULT '{}'::jsonb,
  policy_effectiveness_score NUMERIC(5,4),
  unintended_consequences JSONB DEFAULT '[]'::jsonb,
  second_order_effects JSONB DEFAULT '[]'::jsonb,
  distributional_impact JSONB DEFAULT '{}'::jsonb,
  welfare_change_estimate JSONB DEFAULT '{}'::jsonb,
  recommended_adjustment JSONB DEFAULT '{}'::jsonb,
  adjustment_confidence NUMERIC(5,4),
  learning_rate NUMERIC(10,8) DEFAULT 0.01,
  model_update_applied BOOLEAN DEFAULT false,
  model_update_details JSONB DEFAULT '{}'::jsonb,
  peer_reviewed BOOLEAN DEFAULT false,
  peer_review_notes TEXT,
  publication_ready BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_macro_feedback_domain ON public.macro_policy_feedback_loop(policy_domain);

-- ============================================
-- RLS: Admin-only for all new tables
-- ============================================

ALTER TABLE public.sovereign_state_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economic_state_replay ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_proof_chain ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trust_execution_bridge ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.governance_execution_protocol ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.graph_llm_reasoning ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crisis_early_warning ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.macro_policy_feedback_loop ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN CREATE POLICY "Admin full access on sovereign_state_ledger" ON public.sovereign_state_ledger FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Admin full access on economic_state_replay" ON public.economic_state_replay FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Admin full access on legal_proof_chain" ON public.legal_proof_chain FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Admin full access on trust_execution_bridge" ON public.trust_execution_bridge FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Admin full access on governance_execution_protocol" ON public.governance_execution_protocol FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Admin full access on graph_llm_reasoning" ON public.graph_llm_reasoning FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Admin full access on crisis_early_warning" ON public.crisis_early_warning FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Admin full access on macro_policy_feedback_loop" ON public.macro_policy_feedback_loop FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
