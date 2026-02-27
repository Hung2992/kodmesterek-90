
-- Kernel v14: Unified Civilization Superintelligence Layer
-- Combines: Self-evolving AI + Formal Verified Governance + Planetary Prediction Markets + Adversarial Survival OS

-- 1. Civilization Autopoiesis Engine (Self-evolving institutional biology)
CREATE TABLE public.civilization_autopoiesis_engine (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organism_name TEXT NOT NULL,
  organism_type TEXT NOT NULL DEFAULT 'institutional',
  autopoietic_network JSONB DEFAULT '{}',
  self_production_rules JSONB DEFAULT '{}',
  structural_coupling_map JSONB DEFAULT '{}',
  organizational_closure JSONB DEFAULT '{}',
  metabolic_cycles JSONB DEFAULT '{}',
  reproduction_mechanism TEXT DEFAULT 'budding',
  homeostatic_variables JSONB DEFAULT '{}',
  perturbation_history JSONB DEFAULT '[]',
  adaptation_capacity_score NUMERIC DEFAULT 0,
  entropy_production_rate NUMERIC DEFAULT 0,
  negentropy_intake_rate NUMERIC DEFAULT 0,
  dissipative_structure_config JSONB DEFAULT '{}',
  emergence_detection_log JSONB DEFAULT '[]',
  phase_transition_indicators JSONB DEFAULT '{}',
  bifurcation_points JSONB DEFAULT '[]',
  attractor_landscape JSONB DEFAULT '{}',
  evolutionary_fitness NUMERIC DEFAULT 0.5,
  mutation_rate NUMERIC DEFAULT 0.01,
  selection_pressure JSONB DEFAULT '{}',
  speciation_events JSONB DEFAULT '[]',
  phylogenetic_lineage JSONB DEFAULT '{}',
  symbiosis_partners JSONB DEFAULT '[]',
  parasitism_detection JSONB DEFAULT '{}',
  apoptosis_conditions JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Formal Verified Governance (Proof-theoretic policy execution)
CREATE TABLE public.formal_governance_verification (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_name TEXT NOT NULL,
  policy_type TEXT NOT NULL DEFAULT 'constitutional',
  formal_specification TEXT NOT NULL,
  specification_language TEXT DEFAULT 'temporal_logic',
  proof_status TEXT DEFAULT 'unverified',
  proof_certificate JSONB DEFAULT NULL,
  proof_engine TEXT DEFAULT 'model_checker',
  verification_timestamp TIMESTAMPTZ DEFAULT NULL,
  invariant_properties JSONB DEFAULT '[]',
  safety_properties JSONB DEFAULT '[]',
  liveness_properties JSONB DEFAULT '[]',
  fairness_properties JSONB DEFAULT '[]',
  temporal_logic_formula TEXT DEFAULT NULL,
  model_states_explored BIGINT DEFAULT 0,
  counterexample_trace JSONB DEFAULT NULL,
  bisimulation_equivalence JSONB DEFAULT NULL,
  refinement_chain JSONB DEFAULT '[]',
  abstraction_levels JSONB DEFAULT '{}',
  compositional_proof_structure JSONB DEFAULT '{}',
  assume_guarantee_contracts JSONB DEFAULT '[]',
  constitutional_bounds JSONB DEFAULT '{}',
  human_rights_constraints JSONB DEFAULT '[]',
  economic_minimum_guarantees JSONB DEFAULT '{}',
  democratic_invariants JSONB DEFAULT '[]',
  sovereignty_axioms JSONB DEFAULT '[]',
  theorem_dependencies JSONB DEFAULT '[]',
  formal_audit_trail JSONB DEFAULT '[]',
  certification_authority TEXT DEFAULT NULL,
  expiry_date TIMESTAMPTZ DEFAULT NULL,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Planetary Prediction Market OS (Civilization-scale truth discovery)
CREATE TABLE public.planetary_prediction_market (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_name TEXT NOT NULL,
  market_type TEXT NOT NULL DEFAULT 'binary',
  market_category TEXT DEFAULT 'geopolitical',
  resolution_source TEXT DEFAULT 'oracle_consensus',
  question TEXT NOT NULL,
  resolution_criteria JSONB NOT NULL DEFAULT '{}',
  resolution_date TIMESTAMPTZ DEFAULT NULL,
  resolved_at TIMESTAMPTZ DEFAULT NULL,
  resolution_value NUMERIC DEFAULT NULL,
  oracle_committee JSONB DEFAULT '[]',
  oracle_consensus_threshold NUMERIC DEFAULT 0.67,
  automated_resolution_logic JSONB DEFAULT NULL,
  current_probability NUMERIC DEFAULT 0.5,
  price_history JSONB DEFAULT '[]',
  volume_24h NUMERIC DEFAULT 0,
  total_volume NUMERIC DEFAULT 0,
  liquidity_depth NUMERIC DEFAULT 0,
  market_maker_algorithm TEXT DEFAULT 'LMSR',
  market_maker_params JSONB DEFAULT '{}',
  subsidy_pool NUMERIC DEFAULT 0,
  information_score NUMERIC DEFAULT 0,
  calibration_score NUMERIC DEFAULT NULL,
  brier_score NUMERIC DEFAULT NULL,
  manipulation_detection JSONB DEFAULT '{}',
  wash_trading_flags JSONB DEFAULT '[]',
  insider_trading_detection JSONB DEFAULT '{}',
  conditional_markets JSONB DEFAULT '[]',
  combinatorial_structure JSONB DEFAULT NULL,
  decision_market_link JSONB DEFAULT NULL,
  policy_impact_estimate JSONB DEFAULT '{}',
  geopolitical_sensitivity TEXT DEFAULT 'low',
  regulatory_jurisdiction TEXT DEFAULT NULL,
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Adversarial Survival Architecture (Maximum resilience civilization OS)
CREATE TABLE public.adversarial_survival_architecture (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  architecture_name TEXT NOT NULL,
  architecture_type TEXT NOT NULL DEFAULT 'distributed',
  threat_model JSONB NOT NULL DEFAULT '{}',
  survival_probability NUMERIC DEFAULT 0.99,
  extinction_risk_assessment JSONB DEFAULT '{}',
  existential_threat_catalog JSONB DEFAULT '[]',
  catastrophic_risk_scenarios JSONB DEFAULT '[]',
  black_swan_preparedness JSONB DEFAULT '{}',
  gray_rhino_monitoring JSONB DEFAULT '{}',
  resilience_score NUMERIC DEFAULT 0,
  antifragility_index NUMERIC DEFAULT 0,
  redundancy_architecture JSONB DEFAULT '{}',
  geographic_distribution JSONB DEFAULT '{}',
  temporal_diversification JSONB DEFAULT '{}',
  supply_chain_fortress JSONB DEFAULT '{}',
  energy_independence_score NUMERIC DEFAULT 0,
  food_security_index NUMERIC DEFAULT 0,
  information_sovereignty JSONB DEFAULT '{}',
  cyber_fortress_config JSONB DEFAULT '{}',
  electromagnetic_hardening JSONB DEFAULT '{}',
  biological_defense JSONB DEFAULT '{}',
  nuclear_continuity_plan JSONB DEFAULT '{}',
  climate_adaptation_matrix JSONB DEFAULT '{}',
  social_cohesion_defense JSONB DEFAULT '{}',
  democratic_resilience_score NUMERIC DEFAULT 0,
  institutional_backup_protocols JSONB DEFAULT '{}',
  knowledge_preservation JSONB DEFAULT '{}',
  civilization_seed_vault JSONB DEFAULT '{}',
  recovery_time_objective_days NUMERIC DEFAULT 30,
  minimum_viable_civilization JSONB DEFAULT '{}',
  post_catastrophe_bootstrap JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Civilization Stability Proof Engine (Lyapunov + constitutional invariants)
CREATE TABLE public.civilization_stability_proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proof_name TEXT NOT NULL,
  proof_type TEXT NOT NULL DEFAULT 'lyapunov',
  target_system TEXT NOT NULL,
  lyapunov_function JSONB DEFAULT NULL,
  lyapunov_derivative JSONB DEFAULT NULL,
  stability_type TEXT DEFAULT 'asymptotic',
  region_of_attraction JSONB DEFAULT '{}',
  equilibrium_point JSONB DEFAULT '{}',
  perturbation_bounds JSONB DEFAULT '{}',
  robustness_margin NUMERIC DEFAULT 0,
  passivity_certificate JSONB DEFAULT NULL,
  dissipativity_proof JSONB DEFAULT NULL,
  input_output_stability JSONB DEFAULT '{}',
  gain_scheduling_table JSONB DEFAULT '{}',
  adaptive_controller_proof JSONB DEFAULT NULL,
  switching_stability_proof JSONB DEFAULT NULL,
  dwell_time_bounds JSONB DEFAULT '{}',
  hybrid_automaton_spec JSONB DEFAULT NULL,
  safety_invariant_set JSONB DEFAULT '{}',
  barrier_certificate JSONB DEFAULT NULL,
  reach_avoid_specification JSONB DEFAULT NULL,
  stochastic_stability_bound NUMERIC DEFAULT NULL,
  mean_square_stability BOOLEAN DEFAULT NULL,
  almost_sure_stability BOOLEAN DEFAULT NULL,
  computational_verification_log JSONB DEFAULT '[]',
  numerical_confidence NUMERIC DEFAULT 0.95,
  last_verified_at TIMESTAMPTZ DEFAULT NULL,
  verification_engine TEXT DEFAULT 'SOS_programming',
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Collective Intelligence Swarm Governance (Decision truth discovery)
CREATE TABLE public.collective_intelligence_governance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  swarm_name TEXT NOT NULL,
  governance_type TEXT NOT NULL DEFAULT 'liquid_democracy',
  participant_count INTEGER DEFAULT 0,
  decision_mechanism TEXT DEFAULT 'quadratic_voting',
  aggregation_function TEXT DEFAULT 'geometric_mean',
  wisdom_of_crowds_score NUMERIC DEFAULT 0,
  diversity_index NUMERIC DEFAULT 0,
  independence_score NUMERIC DEFAULT 0,
  decentralization_metric NUMERIC DEFAULT 0,
  information_cascade_detection JSONB DEFAULT '{}',
  groupthink_prevention JSONB DEFAULT '{}',
  minority_protection_rules JSONB DEFAULT '[]',
  futarchy_config JSONB DEFAULT NULL,
  conviction_voting_params JSONB DEFAULT NULL,
  retroactive_funding_rules JSONB DEFAULT NULL,
  epistemic_democracy_weights JSONB DEFAULT '{}',
  deliberation_protocol JSONB DEFAULT '{}',
  argument_mapping JSONB DEFAULT '{}',
  consensus_quality_score NUMERIC DEFAULT 0,
  legitimacy_score NUMERIC DEFAULT 0,
  participation_rate NUMERIC DEFAULT 0,
  sybil_resistance_method TEXT DEFAULT 'proof_of_personhood',
  delegation_graph JSONB DEFAULT '{}',
  reputation_weighted_voting BOOLEAN DEFAULT false,
  skin_in_the_game_requirement JSONB DEFAULT '{}',
  decision_audit_trail JSONB DEFAULT '[]',
  constitutional_compliance BOOLEAN DEFAULT true,
  formal_verification_id UUID DEFAULT NULL,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.civilization_autopoiesis_engine ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.formal_governance_verification ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planetary_prediction_market ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adversarial_survival_architecture ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civilization_stability_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collective_intelligence_governance ENABLE ROW LEVEL SECURITY;

-- Admin-only RLS policies
CREATE POLICY "Admin full access on civilization_autopoiesis_engine" ON public.civilization_autopoiesis_engine FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin full access on formal_governance_verification" ON public.formal_governance_verification FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin full access on planetary_prediction_market" ON public.planetary_prediction_market FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin full access on adversarial_survival_architecture" ON public.adversarial_survival_architecture FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin full access on civilization_stability_proofs" ON public.civilization_stability_proofs FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin full access on collective_intelligence_governance" ON public.collective_intelligence_governance FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Indexes
CREATE INDEX idx_autopoiesis_status ON public.civilization_autopoiesis_engine(status);
CREATE INDEX idx_formal_gov_proof_status ON public.formal_governance_verification(proof_status);
CREATE INDEX idx_prediction_market_status ON public.planetary_prediction_market(status);
CREATE INDEX idx_survival_arch_status ON public.adversarial_survival_architecture(status);
CREATE INDEX idx_stability_proofs_status ON public.civilization_stability_proofs(status);
CREATE INDEX idx_collective_intel_status ON public.collective_intelligence_governance(status);
