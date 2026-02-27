
-- Kernel v16: Civilization Self-Programming Compiler
-- Runtime Safety + Inter-Civilization Protocols + Evolution Guardrails + Meta-Governance

-- 1. Civilization Runtime Safety Compiler (Policy → Sim → Risk → Proof → Deploy)
CREATE TABLE public.civilization_runtime_compiler (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pipeline_name TEXT NOT NULL,
  pipeline_type TEXT NOT NULL DEFAULT 'full_stack',
  source_policy JSONB NOT NULL DEFAULT '{}',
  parsed_ast JSONB DEFAULT NULL,
  semantic_analysis JSONB DEFAULT '{}',
  type_checking_result JSONB DEFAULT NULL,
  intermediate_representation JSONB DEFAULT NULL,
  optimization_passes JSONB DEFAULT '[]',
  simulation_config JSONB DEFAULT '{}',
  simulation_result JSONB DEFAULT NULL,
  monte_carlo_samples INTEGER DEFAULT 10000,
  confidence_interval JSONB DEFAULT '{}',
  risk_assessment JSONB DEFAULT '{}',
  tail_risk_analysis JSONB DEFAULT '{}',
  stress_test_scenarios JSONB DEFAULT '[]',
  proof_obligations_generated JSONB DEFAULT '[]',
  proofs_completed JSONB DEFAULT '[]',
  proofs_failed JSONB DEFAULT '[]',
  proof_coverage_pct NUMERIC DEFAULT 0,
  safety_certificate JSONB DEFAULT NULL,
  deployment_plan JSONB DEFAULT NULL,
  canary_deployment_config JSONB DEFAULT '{}',
  rollback_trigger_conditions JSONB DEFAULT '[]',
  blue_green_state JSONB DEFAULT '{}',
  feature_flag_mapping JSONB DEFAULT '{}',
  a_b_test_design JSONB DEFAULT NULL,
  deployment_impact_monitoring JSONB DEFAULT '{}',
  post_deployment_validation JSONB DEFAULT '{}',
  compilation_time_ms INTEGER DEFAULT NULL,
  total_pipeline_time_ms INTEGER DEFAULT NULL,
  compiler_version TEXT DEFAULT '1.0',
  target_runtime TEXT DEFAULT 'governance_vm_v2',
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Inter-Civilization Protocol Layer (Multi-sovereign coordination)
CREATE TABLE public.inter_civilization_protocol (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol_name TEXT NOT NULL,
  protocol_type TEXT NOT NULL DEFAULT 'bilateral',
  participating_civilizations JSONB NOT NULL DEFAULT '[]',
  sovereignty_preservation_rules JSONB DEFAULT '{}',
  non_interference_axioms JSONB DEFAULT '[]',
  mutual_recognition_terms JSONB DEFAULT '{}',
  diplomatic_channel_config JSONB DEFAULT '{}',
  ambassador_agent_ids JSONB DEFAULT '[]',
  credential_exchange_protocol JSONB DEFAULT '{}',
  treaty_template_library JSONB DEFAULT '[]',
  active_treaties JSONB DEFAULT '[]',
  treaty_compliance_monitor JSONB DEFAULT '{}',
  trade_protocol JSONB DEFAULT '{}',
  tariff_negotiation_engine JSONB DEFAULT '{}',
  currency_exchange_mechanism JSONB DEFAULT '{}',
  capital_flow_agreements JSONB DEFAULT '[]',
  intellectual_property_framework JSONB DEFAULT '{}',
  technology_transfer_rules JSONB DEFAULT '{}',
  conflict_escalation_ladder JSONB DEFAULT '[]',
  de_escalation_protocols JSONB DEFAULT '[]',
  mediation_ai_config JSONB DEFAULT '{}',
  arbitration_mechanism JSONB DEFAULT '{}',
  sanctions_framework JSONB DEFAULT '{}',
  collective_security_pact JSONB DEFAULT NULL,
  mutual_defense_obligations JSONB DEFAULT '[]',
  peacekeeping_protocol JSONB DEFAULT '{}',
  humanitarian_corridor_rules JSONB DEFAULT '{}',
  refugee_protocol JSONB DEFAULT '{}',
  climate_cooperation_framework JSONB DEFAULT '{}',
  pandemic_response_protocol JSONB DEFAULT '{}',
  space_governance_treaty JSONB DEFAULT NULL,
  ai_governance_mutual_framework JSONB DEFAULT '{}',
  nuclear_non_proliferation JSONB DEFAULT '{}',
  cyber_warfare_conventions JSONB DEFAULT '{}',
  information_sharing_protocol JSONB DEFAULT '{}',
  joint_simulation_capability JSONB DEFAULT '{}',
  interoperability_standards JSONB DEFAULT '{}',
  status TEXT DEFAULT 'negotiating',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Institutional AI Evolution Guardrails (Self-improvement safety)
CREATE TABLE public.institutional_evolution_guardrails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guardrail_name TEXT NOT NULL,
  guardrail_type TEXT NOT NULL DEFAULT 'comprehensive',
  mutation_audit_trail JSONB DEFAULT '[]',
  mutation_rate_limits JSONB DEFAULT '{}',
  max_mutation_magnitude NUMERIC DEFAULT 0.1,
  forbidden_mutation_zones JSONB DEFAULT '[]',
  mutation_revert_conditions JSONB DEFAULT '[]',
  genetic_drift_detection JSONB DEFAULT '{}',
  fitness_landscape_map JSONB DEFAULT '{}',
  local_optima_escape_strategy JSONB DEFAULT '{}',
  evolutionary_dead_end_detection JSONB DEFAULT '{}',
  speciation_control JSONB DEFAULT '{}',
  extinction_prevention JSONB DEFAULT '{}',
  diversity_maintenance_rules JSONB DEFAULT '[]',
  monoculture_risk_detection JSONB DEFAULT '{}',
  co_evolution_tracking JSONB DEFAULT '{}',
  arms_race_detection JSONB DEFAULT '{}',
  red_queen_dynamics JSONB DEFAULT '{}',
  alignment_drift_detector JSONB DEFAULT '{}',
  value_lock_in_prevention JSONB DEFAULT '{}',
  constitutional_mutation_block JSONB DEFAULT '[]',
  ethical_invariant_enforcement JSONB DEFAULT '{}',
  human_oversight_triggers JSONB DEFAULT '[]',
  reversibility_requirements JSONB DEFAULT '{}',
  sandbox_evolution_environment JSONB DEFAULT '{}',
  evolution_simulation_before_deploy BOOLEAN DEFAULT true,
  generational_checkpoint_policy JSONB DEFAULT '{}',
  phylogenetic_audit_log JSONB DEFAULT '[]',
  evolutionary_rollback_capability JSONB DEFAULT '{}',
  containment_breach_response JSONB DEFAULT '{}',
  self_improvement_speed_limit NUMERIC DEFAULT 1.0,
  recursive_improvement_depth_limit INTEGER DEFAULT 3,
  intelligence_explosion_circuit_breaker JSONB DEFAULT '{}',
  corrigibility_maintenance JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Meta-Governance Arbitration Layer (Governance-of-governance)
CREATE TABLE public.meta_governance_arbitration (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  arbitration_name TEXT NOT NULL,
  arbitration_type TEXT NOT NULL DEFAULT 'constitutional',
  governance_domains JSONB NOT NULL DEFAULT '[]',
  jurisdiction_map JSONB DEFAULT '{}',
  supremacy_hierarchy JSONB DEFAULT '[]',
  conflict_detection_rules JSONB DEFAULT '[]',
  active_conflicts JSONB DEFAULT '[]',
  resolution_history JSONB DEFAULT '[]',
  precedent_database JSONB DEFAULT '[]',
  stare_decisis_rules JSONB DEFAULT '{}',
  constitutional_court_config JSONB DEFAULT '{}',
  judicial_review_triggers JSONB DEFAULT '[]',
  certiorari_criteria JSONB DEFAULT '{}',
  amicus_curiae_protocol JSONB DEFAULT '{}',
  dissenting_opinion_archive JSONB DEFAULT '[]',
  concurring_opinion_archive JSONB DEFAULT '[]',
  proportionality_test JSONB DEFAULT '{}',
  subsidiarity_principle JSONB DEFAULT '{}',
  separation_of_powers_enforcement JSONB DEFAULT '{}',
  checks_and_balances_matrix JSONB DEFAULT '{}',
  power_concentration_detection JSONB DEFAULT '{}',
  democratic_backsliding_indicators JSONB DEFAULT '[]',
  legitimacy_crisis_detection JSONB DEFAULT '{}',
  constitutional_amendment_process JSONB DEFAULT '{}',
  emergency_powers_framework JSONB DEFAULT '{}',
  sunset_clause_enforcement JSONB DEFAULT '{}',
  transparency_requirements JSONB DEFAULT '{}',
  accountability_chain JSONB DEFAULT '[]',
  ombudsman_ai_config JSONB DEFAULT '{}',
  whistleblower_protection JSONB DEFAULT '{}',
  public_interest_litigation JSONB DEFAULT '{}',
  meta_meta_governance_limit INTEGER DEFAULT 3,
  recursion_depth_current INTEGER DEFAULT 0,
  goedel_incompleteness_acknowledgment TEXT DEFAULT 'This system cannot fully verify its own consistency',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.civilization_runtime_compiler ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inter_civilization_protocol ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutional_evolution_guardrails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meta_governance_arbitration ENABLE ROW LEVEL SECURITY;

-- Admin-only policies
CREATE POLICY "Admin full access on civilization_runtime_compiler" ON public.civilization_runtime_compiler FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin full access on inter_civilization_protocol" ON public.inter_civilization_protocol FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin full access on institutional_evolution_guardrails" ON public.institutional_evolution_guardrails FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin full access on meta_governance_arbitration" ON public.meta_governance_arbitration FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Indexes
CREATE INDEX idx_runtime_compiler_status ON public.civilization_runtime_compiler(status);
CREATE INDEX idx_inter_civ_protocol_status ON public.inter_civilization_protocol(status);
CREATE INDEX idx_evolution_guardrails_status ON public.institutional_evolution_guardrails(status);
CREATE INDEX idx_meta_governance_status ON public.meta_governance_arbitration(status);
