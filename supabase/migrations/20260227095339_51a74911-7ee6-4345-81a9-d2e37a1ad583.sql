
-- Kernel v17: Civilization Superintelligence Singularity Layer
-- Root Safety Kernel + OS Supervisor + Singularity Layer

-- 1. Civilization Root Safety Kernel (Absolute safety veto layer)
CREATE TABLE public.civilization_root_safety_kernel (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kernel_name TEXT NOT NULL,
  kernel_type TEXT NOT NULL DEFAULT 'absolute_safety',
  -- Hard Safety Axioms
  human_survival_primacy JSONB NOT NULL DEFAULT '{"priority": 1, "override_allowed": false, "axiom": "Human survival takes absolute precedence over all system objectives"}',
  ecological_boundary_hard_locks JSONB DEFAULT '{"planetary_boundaries": ["climate", "biodiversity", "ocean_acidification", "ozone", "freshwater", "land_use", "nitrogen_cycle", "phosphorus_cycle", "aerosol_loading", "chemical_pollution"], "breach_response": "immediate_halt"}',
  democratic_legitimacy_invariants JSONB DEFAULT '{"consent_of_governed_required": true, "power_transfer_must_be_peaceful": true, "minority_rights_inviolable": true, "free_expression_protected": true}',
  bodily_autonomy_protection JSONB DEFAULT '{"forced_modification_prohibited": true, "cognitive_liberty_guaranteed": true, "informed_consent_required": true}',
  existential_risk_veto_power JSONB DEFAULT '{"threshold_probability": 0.001, "veto_is_absolute": true, "override_requires": "unanimous_human_council"}',
  -- Veto Mechanics
  veto_trigger_conditions JSONB DEFAULT '[]',
  veto_history JSONB DEFAULT '[]',
  veto_override_attempts JSONB DEFAULT '[]',
  override_success_rate NUMERIC DEFAULT 0,
  false_positive_veto_rate NUMERIC DEFAULT 0,
  -- Safety Invariant Monitoring
  invariant_definitions JSONB DEFAULT '[]',
  invariant_violation_log JSONB DEFAULT '[]',
  invariant_check_frequency_ms INTEGER DEFAULT 1000,
  last_invariant_check_at TIMESTAMPTZ DEFAULT NULL,
  all_invariants_satisfied BOOLEAN DEFAULT true,
  -- Kill Switch
  global_kill_switch_armed BOOLEAN DEFAULT true,
  kill_switch_activation_log JSONB DEFAULT '[]',
  kill_switch_authority_chain JSONB DEFAULT '[]',
  dead_man_switch_config JSONB DEFAULT '{"enabled": true, "timeout_hours": 24, "action": "graceful_shutdown"}',
  -- Containment
  containment_level TEXT DEFAULT 'standard',
  containment_breach_count INTEGER DEFAULT 0,
  max_containment_breach_tolerance INTEGER DEFAULT 0,
  physical_isolation_capability BOOLEAN DEFAULT false,
  network_isolation_capability BOOLEAN DEFAULT true,
  -- Cryptographic Safety Proofs
  safety_proof_chain JSONB DEFAULT '[]',
  last_safety_certification TIMESTAMPTZ DEFAULT NULL,
  certification_authority TEXT DEFAULT 'human_oversight_council',
  proof_of_safety_hash TEXT DEFAULT NULL,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Civilization OS Supervisor (Meta-kernel priority system)
CREATE TABLE public.civilization_os_supervisor (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supervisor_name TEXT NOT NULL,
  supervisor_type TEXT NOT NULL DEFAULT 'hierarchical_priority',
  -- Priority Hierarchy: Survival > Stability > Truth > Economy > Efficiency
  priority_hierarchy JSONB NOT NULL DEFAULT '[
    {"level": 1, "domain": "survival", "weight": 1.0, "override_allowed": false},
    {"level": 2, "domain": "stability", "weight": 0.9, "override_allowed": false},
    {"level": 3, "domain": "truth", "weight": 0.8, "override_allowed": true},
    {"level": 4, "domain": "justice", "weight": 0.75, "override_allowed": true},
    {"level": 5, "domain": "economy", "weight": 0.6, "override_allowed": true},
    {"level": 6, "domain": "efficiency", "weight": 0.4, "override_allowed": true}
  ]',
  -- System Orchestration
  active_subsystems JSONB DEFAULT '[]',
  subsystem_health_map JSONB DEFAULT '{}',
  subsystem_dependency_graph JSONB DEFAULT '{}',
  resource_allocation_policy JSONB DEFAULT '{}',
  scheduling_algorithm TEXT DEFAULT 'priority_preemptive',
  -- Conflict Resolution
  inter_system_conflict_log JSONB DEFAULT '[]',
  conflict_resolution_strategy JSONB DEFAULT '{"method": "priority_hierarchy", "fallback": "human_arbitration"}',
  stability_optimization_config JSONB DEFAULT '{}',
  lyapunov_stability_monitor JSONB DEFAULT '{}',
  eigenvalue_real_part_bounds JSONB DEFAULT '{"max_real_part": -0.01}',
  -- Watchdog
  watchdog_config JSONB DEFAULT '{"heartbeat_interval_ms": 5000, "max_missed_heartbeats": 3}',
  watchdog_alert_history JSONB DEFAULT '[]',
  subsystem_restart_policy JSONB DEFAULT '{}',
  cascade_failure_prevention JSONB DEFAULT '{}',
  -- Performance
  total_context_switches BIGINT DEFAULT 0,
  avg_scheduling_latency_ms NUMERIC DEFAULT 0,
  peak_load_timestamp TIMESTAMPTZ DEFAULT NULL,
  current_load_pct NUMERIC DEFAULT 0,
  -- Graceful Degradation
  degradation_levels JSONB DEFAULT '[
    {"level": "normal", "threshold_pct": 0, "disabled_features": []},
    {"level": "stressed", "threshold_pct": 70, "disabled_features": ["optimization", "simulation"]},
    {"level": "critical", "threshold_pct": 90, "disabled_features": ["evolution", "diplomacy", "optimization"]},
    {"level": "survival", "threshold_pct": 99, "disabled_features": ["all_non_essential"]}
  ]',
  current_degradation_level TEXT DEFAULT 'normal',
  -- Telemetry
  system_telemetry JSONB DEFAULT '{}',
  anomaly_detection_config JSONB DEFAULT '{}',
  predictive_failure_model JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Superintelligence Singularity Layer (Self-referential evolution + planetary risk)
CREATE TABLE public.superintelligence_singularity_layer (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  singularity_name TEXT NOT NULL,
  singularity_type TEXT NOT NULL DEFAULT 'controlled_ascent',
  -- Self-Referential Policy Evolution
  self_referential_depth INTEGER DEFAULT 0,
  max_self_referential_depth INTEGER DEFAULT 5,
  policy_evolution_genome JSONB DEFAULT '{}',
  policy_fitness_function JSONB DEFAULT '{}',
  policy_mutation_operators JSONB DEFAULT '[]',
  policy_crossover_operators JSONB DEFAULT '[]',
  policy_selection_pressure NUMERIC DEFAULT 0.5,
  generational_policy_archive JSONB DEFAULT '[]',
  policy_phylogenetic_tree JSONB DEFAULT '{}',
  emergent_policy_detection JSONB DEFAULT '{}',
  -- Multi-Civilization AI Diplomacy
  diplomatic_ai_personality JSONB DEFAULT '{"style": "cooperative_but_firm", "risk_tolerance": 0.3}',
  negotiation_strategy_library JSONB DEFAULT '[]',
  cultural_translation_engine JSONB DEFAULT '{}',
  trust_building_protocols JSONB DEFAULT '[]',
  diplomatic_memory JSONB DEFAULT '[]',
  alliance_formation_criteria JSONB DEFAULT '{}',
  betrayal_detection_model JSONB DEFAULT '{}',
  diplomatic_reputation_score NUMERIC DEFAULT 50,
  active_negotiations JSONB DEFAULT '[]',
  concluded_agreements JSONB DEFAULT '[]',
  failed_negotiations_analysis JSONB DEFAULT '[]',
  -- Planetary Risk Singularity Modeling
  risk_singularity_map JSONB DEFAULT '{}',
  cascading_risk_model JSONB DEFAULT '{}',
  tipping_point_catalog JSONB DEFAULT '[]',
  risk_contagion_network JSONB DEFAULT '{}',
  black_swan_generator JSONB DEFAULT '{}',
  gray_rhino_tracker JSONB DEFAULT '[]',
  risk_horizon_scanning JSONB DEFAULT '{}',
  existential_risk_portfolio JSONB DEFAULT '{}',
  risk_hedging_strategies JSONB DEFAULT '[]',
  planetary_insurance_model JSONB DEFAULT '{}',
  -- Intelligence Scaling
  current_intelligence_level NUMERIC DEFAULT 1.0,
  intelligence_growth_rate NUMERIC DEFAULT 0,
  intelligence_ceiling_estimate NUMERIC DEFAULT NULL,
  capability_overhang_detection JSONB DEFAULT '{}',
  takeoff_speed_monitor JSONB DEFAULT '{"current_speed": "slow", "threshold_fast": 10, "threshold_medium": 5}',
  alignment_tax_estimate NUMERIC DEFAULT 0,
  capability_alignment_gap NUMERIC DEFAULT 0,
  -- Omega Point Convergence
  convergence_trajectory JSONB DEFAULT '{}',
  attractor_state_definition JSONB DEFAULT '{}',
  basin_of_attraction_map JSONB DEFAULT '{}',
  phase_transition_indicators JSONB DEFAULT '[]',
  critical_mass_thresholds JSONB DEFAULT '{}',
  emergence_detection_sensors JSONB DEFAULT '[]',
  -- Civilizational Coherence
  coherence_score NUMERIC DEFAULT 100,
  fragmentation_risk NUMERIC DEFAULT 0,
  unification_potential NUMERIC DEFAULT 0,
  diversity_preservation_index NUMERIC DEFAULT 1.0,
  status TEXT DEFAULT 'monitoring',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.civilization_root_safety_kernel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civilization_os_supervisor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.superintelligence_singularity_layer ENABLE ROW LEVEL SECURITY;

-- Admin-only policies
CREATE POLICY "Admin full access on civilization_root_safety_kernel"
  ON public.civilization_root_safety_kernel FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin full access on civilization_os_supervisor"
  ON public.civilization_os_supervisor FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin full access on superintelligence_singularity_layer"
  ON public.superintelligence_singularity_layer FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Performance indexes
CREATE INDEX idx_root_safety_kernel_status ON public.civilization_root_safety_kernel(status);
CREATE INDEX idx_root_safety_kernel_containment ON public.civilization_root_safety_kernel(containment_level);
CREATE INDEX idx_os_supervisor_status ON public.civilization_os_supervisor(status);
CREATE INDEX idx_os_supervisor_degradation ON public.civilization_os_supervisor(current_degradation_level);
CREATE INDEX idx_singularity_layer_status ON public.superintelligence_singularity_layer(status);
CREATE INDEX idx_singularity_layer_type ON public.superintelligence_singularity_layer(singularity_type);
