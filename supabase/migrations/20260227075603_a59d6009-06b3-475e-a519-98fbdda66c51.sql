
-- =====================================================
-- PHASE 3: FINANCIAL DIGITAL TWIN + ADVERSARIAL AI WARFARE + AUTONOMOUS SETTLEMENT AGENTS
-- =====================================================

-- =====================================================
-- MODULE 1: DIGITAL FINANCIAL TWIN ENGINE
-- =====================================================

-- Financial Digital Twin: parallel universe simulation
CREATE TABLE IF NOT EXISTS public.financial_digital_twins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_name TEXT NOT NULL,
  twin_type TEXT NOT NULL DEFAULT 'full_network', -- full_network, corridor, participant, macro
  base_snapshot_id UUID REFERENCES public.systemic_risk_snapshots(id),
  twin_state JSONB NOT NULL DEFAULT '{}',
  monetary_parameters JSONB DEFAULT '{}', -- interest rates, reserve ratios, velocity targets
  network_topology JSONB DEFAULT '{}',
  participant_models JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID,
  status TEXT NOT NULL DEFAULT 'active', -- active, archived, diverged
  divergence_score NUMERIC DEFAULT 0,
  sync_lag_ms INTEGER DEFAULT 0,
  last_sync_at TIMESTAMPTZ
);

ALTER TABLE public.financial_digital_twins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access financial_digital_twins"
  ON public.financial_digital_twins FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Twin simulation scenarios
CREATE TABLE IF NOT EXISTS public.twin_simulation_scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id UUID NOT NULL REFERENCES public.financial_digital_twins(id) ON DELETE CASCADE,
  scenario_name TEXT NOT NULL,
  scenario_type TEXT NOT NULL, -- monetary_shock, liquidity_crisis, participant_failure, contagion, stress_test
  scenario_parameters JSONB NOT NULL DEFAULT '{}',
  initial_conditions JSONB DEFAULT '{}',
  shock_sequence JSONB DEFAULT '[]', -- ordered list of shocks to apply
  duration_epochs INTEGER DEFAULT 100,
  monte_carlo_paths INTEGER DEFAULT 1000,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, running, completed, failed
  execution_time_ms INTEGER,
  resource_cost_estimate NUMERIC DEFAULT 0,
  cpu_budget_seconds INTEGER DEFAULT 300,
  memory_budget_mb INTEGER DEFAULT 512,
  created_by UUID
);

ALTER TABLE public.twin_simulation_scenarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access twin_simulation_scenarios"
  ON public.twin_simulation_scenarios FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Twin simulation results per epoch
CREATE TABLE IF NOT EXISTS public.twin_simulation_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scenario_id UUID NOT NULL REFERENCES public.twin_simulation_scenarios(id) ON DELETE CASCADE,
  epoch_number INTEGER NOT NULL,
  twin_state_delta JSONB NOT NULL DEFAULT '{}',
  metrics JSONB NOT NULL DEFAULT '{}', -- liquidity, settlement rate, failure count, etc.
  contagion_map JSONB DEFAULT '{}',
  liquidity_wave_propagation JSONB DEFAULT '{}', -- wave amplitude, velocity, decay
  settlement_velocity_decay JSONB DEFAULT '{}',
  capital_gravitational_clusters JSONB DEFAULT '{}',
  participant_failures TEXT[] DEFAULT '{}',
  cascade_depth INTEGER DEFAULT 0,
  systemic_stress_index NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.twin_simulation_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access twin_simulation_results"
  ON public.twin_simulation_results FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Monetary physics: wave propagation + gravity models
CREATE TABLE IF NOT EXISTS public.monetary_flow_physics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id UUID REFERENCES public.financial_digital_twins(id),
  physics_type TEXT NOT NULL, -- liquidity_wave, settlement_gravity, capital_clustering, velocity_field
  model_parameters JSONB NOT NULL DEFAULT '{}',
  propagation_matrix JSONB DEFAULT '{}', -- NxN participant influence matrix
  damping_coefficients JSONB DEFAULT '{}',
  resonance_frequencies JSONB DEFAULT '{}', -- dangerous oscillation points
  field_snapshot JSONB DEFAULT '{}', -- current state of the physics field
  energy_distribution JSONB DEFAULT '{}',
  entropy_measure NUMERIC DEFAULT 0,
  stability_eigenvalues JSONB DEFAULT '{}', -- system stability analysis
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  computed_by TEXT DEFAULT 'system'
);

ALTER TABLE public.monetary_flow_physics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access monetary_flow_physics"
  ON public.monetary_flow_physics FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- =====================================================
-- MODULE 2: ADVERSARIAL AI WARFARE LAYER
-- =====================================================

-- Adversarial attack models registry
CREATE TABLE IF NOT EXISTS public.adversarial_attack_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attack_name TEXT NOT NULL,
  attack_type TEXT NOT NULL, -- model_poisoning, input_perturbation, collusion, market_manipulation, sybil, front_running
  attack_vector JSONB NOT NULL DEFAULT '{}',
  target_component TEXT NOT NULL, -- risk_model, governance, settlement, liquidity, behavioral_profile
  sophistication_level TEXT NOT NULL DEFAULT 'intermediate', -- basic, intermediate, advanced, nation_state
  detection_difficulty NUMERIC DEFAULT 0.5,
  historical_frequency NUMERIC DEFAULT 0,
  countermeasure_ids UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_active BOOLEAN DEFAULT true,
  created_by UUID
);

ALTER TABLE public.adversarial_attack_models ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access adversarial_attack_models"
  ON public.adversarial_attack_models FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Adversarial simulation runs
CREATE TABLE IF NOT EXISTS public.adversarial_simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attack_model_id UUID NOT NULL REFERENCES public.adversarial_attack_models(id),
  twin_id UUID REFERENCES public.financial_digital_twins(id),
  simulation_name TEXT NOT NULL,
  attacker_strategy JSONB NOT NULL DEFAULT '{}',
  attacker_resources JSONB DEFAULT '{}', -- budget, compute, colluding_nodes
  defender_configuration JSONB DEFAULT '{}',
  attack_timeline JSONB DEFAULT '[]', -- sequence of attack actions
  defense_responses JSONB DEFAULT '[]',
  outcome TEXT, -- detected, mitigated, successful, partial_success
  damage_assessment JSONB DEFAULT '{}',
  detection_latency_ms INTEGER,
  false_positive_rate NUMERIC,
  false_negative_rate NUMERIC,
  recommendations JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending',
  created_by UUID
);

ALTER TABLE public.adversarial_simulations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access adversarial_simulations"
  ON public.adversarial_simulations FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Countermeasure registry
CREATE TABLE IF NOT EXISTS public.adversarial_countermeasures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  countermeasure_name TEXT NOT NULL,
  countermeasure_type TEXT NOT NULL, -- input_validation, anomaly_detection, rate_limiting, isolation, rollback, consensus_hardening
  target_attack_types TEXT[] NOT NULL DEFAULT '{}',
  implementation JSONB NOT NULL DEFAULT '{}',
  effectiveness_score NUMERIC DEFAULT 0, -- 0-1
  false_positive_cost NUMERIC DEFAULT 0,
  deployment_status TEXT NOT NULL DEFAULT 'proposed', -- proposed, testing, deployed, deprecated
  performance_overhead_pct NUMERIC DEFAULT 0,
  last_triggered_at TIMESTAMPTZ,
  trigger_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.adversarial_countermeasures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access adversarial_countermeasures"
  ON public.adversarial_countermeasures FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Fraud evolution tracking
CREATE TABLE IF NOT EXISTS public.fraud_evolution_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  detected_pattern JSONB NOT NULL,
  pattern_type TEXT NOT NULL, -- new_vector, mutation, escalation, combination
  parent_pattern_id UUID REFERENCES public.fraud_evolution_log(id),
  generation INTEGER DEFAULT 1,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  occurrence_count INTEGER DEFAULT 1,
  severity_trend TEXT DEFAULT 'stable', -- increasing, stable, decreasing
  adaptation_speed_hours NUMERIC, -- how fast attacker adapted
  affected_participants TEXT[] DEFAULT '{}',
  countermeasure_effectiveness JSONB DEFAULT '{}',
  is_active_threat BOOLEAN DEFAULT true
);

ALTER TABLE public.fraud_evolution_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access fraud_evolution_log"
  ON public.fraud_evolution_log FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- =====================================================
-- MODULE 3: AUTONOMOUS SETTLEMENT AI AGENTS
-- =====================================================

-- Settlement AI agent registry
CREATE TABLE IF NOT EXISTS public.settlement_ai_agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_name TEXT NOT NULL,
  agent_type TEXT NOT NULL, -- liquidity_router, corridor_negotiator, failure_predictor, cost_optimizer, risk_assessor
  agent_version TEXT NOT NULL DEFAULT '1.0.0',
  model_id UUID REFERENCES public.ml_model_registry(id),
  configuration JSONB NOT NULL DEFAULT '{}',
  capabilities TEXT[] NOT NULL DEFAULT '{}',
  performance_metrics JSONB DEFAULT '{}',
  reward_function JSONB DEFAULT '{}', -- RL reward definition
  policy_constraints JSONB DEFAULT '{}', -- hard limits on agent actions
  max_authority_level TEXT NOT NULL DEFAULT 'suggest', -- suggest, execute_minor, execute_major, autonomous
  status TEXT NOT NULL DEFAULT 'training', -- training, testing, deployed, suspended, retired
  deployed_at TIMESTAMPTZ,
  last_action_at TIMESTAMPTZ,
  total_actions_taken INTEGER DEFAULT 0,
  total_value_optimized NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.settlement_ai_agents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access settlement_ai_agents"
  ON public.settlement_ai_agents FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Agent action log (every action an agent takes)
CREATE TABLE IF NOT EXISTS public.agent_action_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES public.settlement_ai_agents(id),
  action_type TEXT NOT NULL, -- route_liquidity, negotiate_cost, predict_failure, optimize_path, hedge_risk
  action_parameters JSONB NOT NULL DEFAULT '{}',
  preconditions JSONB DEFAULT '{}',
  predicted_outcome JSONB DEFAULT '{}',
  actual_outcome JSONB,
  reward_received NUMERIC,
  confidence NUMERIC NOT NULL DEFAULT 0,
  reasoning_graph_id UUID REFERENCES public.ai_reasoning_graphs(id),
  governance_required BOOLEAN DEFAULT false,
  governance_decision_id UUID,
  execution_status TEXT NOT NULL DEFAULT 'proposed', -- proposed, approved, executing, completed, failed, rolled_back
  execution_time_ms INTEGER,
  value_impact NUMERIC DEFAULT 0, -- positive = saved money, negative = cost
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  executed_at TIMESTAMPTZ,
  settled_at TIMESTAMPTZ
);

ALTER TABLE public.agent_action_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access agent_action_log"
  ON public.agent_action_log FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Multi-agent coordination
CREATE TABLE IF NOT EXISTS public.agent_coordination_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_type TEXT NOT NULL, -- negotiation, consensus, conflict_resolution, joint_optimization
  participating_agent_ids UUID[] NOT NULL DEFAULT '{}',
  objective JSONB NOT NULL DEFAULT '{}',
  negotiation_rounds JSONB DEFAULT '[]',
  consensus_state JSONB DEFAULT '{}',
  outcome JSONB,
  pareto_efficiency_score NUMERIC,
  nash_equilibrium_reached BOOLEAN DEFAULT false,
  conflict_resolution_method TEXT, -- voting, arbitration, escalation, compromise
  total_rounds INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active'
);

ALTER TABLE public.agent_coordination_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access agent_coordination_sessions"
  ON public.agent_coordination_sessions FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Intelligent liquidity routing paths
CREATE TABLE IF NOT EXISTS public.intelligent_liquidity_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES public.settlement_ai_agents(id),
  source_corridor TEXT NOT NULL,
  destination_corridor TEXT NOT NULL,
  route_path JSONB NOT NULL DEFAULT '[]', -- ordered list of intermediate nodes
  total_cost NUMERIC NOT NULL DEFAULT 0,
  total_latency_ms INTEGER DEFAULT 0,
  liquidity_available NUMERIC DEFAULT 0,
  failure_probability NUMERIC DEFAULT 0,
  alternative_routes JSONB DEFAULT '[]',
  optimization_objective TEXT DEFAULT 'cost', -- cost, speed, reliability, balanced
  route_score NUMERIC DEFAULT 0,
  valid_until TIMESTAMPTZ,
  times_used INTEGER DEFAULT 0,
  avg_actual_cost NUMERIC,
  avg_actual_latency_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.intelligent_liquidity_routes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access intelligent_liquidity_routes"
  ON public.intelligent_liquidity_routes FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Settlement failure prediction
CREATE TABLE IF NOT EXISTS public.settlement_failure_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES public.settlement_ai_agents(id),
  target_epoch_id UUID,
  target_participant_id TEXT,
  target_corridor TEXT,
  prediction_type TEXT NOT NULL, -- participant_default, liquidity_shortfall, timeout, cascade_failure
  failure_probability NUMERIC NOT NULL DEFAULT 0,
  confidence NUMERIC NOT NULL DEFAULT 0,
  time_horizon_minutes INTEGER NOT NULL DEFAULT 60,
  contributing_factors JSONB DEFAULT '[]',
  recommended_actions JSONB DEFAULT '[]',
  preventive_cost_estimate NUMERIC DEFAULT 0,
  failure_cost_estimate NUMERIC DEFAULT 0,
  model_version TEXT,
  prediction_hash TEXT,
  outcome_verified BOOLEAN,
  outcome_actual TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  verified_at TIMESTAMPTZ
);

ALTER TABLE public.settlement_failure_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access settlement_failure_predictions"
  ON public.settlement_failure_predictions FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- =====================================================
-- CROSS-MODULE: CAUSAL LEARNING FEEDBACK LOOP
-- =====================================================

-- Financial history causal graph (learning from outcomes)
CREATE TABLE IF NOT EXISTS public.financial_causal_graph (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL, -- prediction, simulation, decision, outcome, learning
  source_id UUID NOT NULL,
  source_table TEXT NOT NULL,
  parent_event_id UUID REFERENCES public.financial_causal_graph(id),
  causal_chain_root_id UUID,
  event_data JSONB NOT NULL DEFAULT '{}',
  outcome_data JSONB,
  prediction_accuracy NUMERIC, -- how accurate was the prediction vs outcome
  learning_delta JSONB, -- what the system learned
  feedback_applied BOOLEAN DEFAULT false,
  feedback_applied_to TEXT[], -- which models/agents received the learning
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  chain_depth INTEGER DEFAULT 0,
  merkle_hash TEXT, -- merkle tree hash for audit integrity
  parent_merkle_hash TEXT
);

ALTER TABLE public.financial_causal_graph ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access financial_causal_graph"
  ON public.financial_causal_graph FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- Merkle audit roots per subsystem
CREATE TABLE IF NOT EXISTS public.subsystem_audit_roots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subsystem_name TEXT NOT NULL, -- risk, simulation, governance, settlement, adversarial
  merkle_root_hash TEXT NOT NULL,
  entries_count INTEGER NOT NULL DEFAULT 0,
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  previous_root_id UUID REFERENCES public.subsystem_audit_roots(id),
  cross_subsystem_links JSONB DEFAULT '{}', -- links to other subsystem roots
  verified_at TIMESTAMPTZ,
  verified_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.subsystem_audit_roots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin access subsystem_audit_roots"
  ON public.subsystem_audit_roots FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_twin_sim_scenarios_twin ON public.twin_simulation_scenarios(twin_id);
CREATE INDEX IF NOT EXISTS idx_twin_sim_results_scenario ON public.twin_simulation_results(scenario_id);
CREATE INDEX IF NOT EXISTS idx_monetary_physics_twin ON public.monetary_flow_physics(twin_id);
CREATE INDEX IF NOT EXISTS idx_adversarial_sims_attack ON public.adversarial_simulations(attack_model_id);
CREATE INDEX IF NOT EXISTS idx_fraud_evolution_parent ON public.fraud_evolution_log(parent_pattern_id);
CREATE INDEX IF NOT EXISTS idx_agent_actions_agent ON public.agent_action_log(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_actions_status ON public.agent_action_log(execution_status);
CREATE INDEX IF NOT EXISTS idx_liquidity_routes_corridors ON public.intelligent_liquidity_routes(source_corridor, destination_corridor);
CREATE INDEX IF NOT EXISTS idx_failure_predictions_agent ON public.settlement_failure_predictions(agent_id);
CREATE INDEX IF NOT EXISTS idx_failure_predictions_type ON public.settlement_failure_predictions(prediction_type);
CREATE INDEX IF NOT EXISTS idx_causal_graph_parent ON public.financial_causal_graph(parent_event_id);
CREATE INDEX IF NOT EXISTS idx_causal_graph_root ON public.financial_causal_graph(causal_chain_root_id);
CREATE INDEX IF NOT EXISTS idx_audit_roots_subsystem ON public.subsystem_audit_roots(subsystem_name);
