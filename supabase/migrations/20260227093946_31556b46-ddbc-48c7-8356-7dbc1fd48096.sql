
-- ============================================================
-- KERNEL v12: ADVERSARIAL CIVILIZATION SECURITY LAYER
-- Economic warfare + AI defense + Protocol attack modeling + Regulatory attack surface
-- ============================================================

-- 1. ECONOMIC WARFARE SIMULATION
CREATE TABLE public.economic_warfare_simulation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    simulation_name TEXT NOT NULL,
    warfare_type TEXT NOT NULL DEFAULT 'trade_war',
    aggressor_profile JSONB DEFAULT '{}',
    target_profile JSONB DEFAULT '{}',
    attack_vectors JSONB DEFAULT '[]',
    escalation_ladder JSONB DEFAULT '[]',
    current_escalation_level INTEGER DEFAULT 0,
    economic_damage_model JSONB DEFAULT '{}',
    collateral_damage_estimate JSONB DEFAULT '{}',
    sanctions_scenario JSONB DEFAULT '{}',
    currency_weaponization JSONB DEFAULT '{}',
    supply_chain_disruption JSONB DEFAULT '{}',
    energy_leverage_model JSONB DEFAULT '{}',
    financial_contagion_paths JSONB DEFAULT '[]',
    retaliation_strategies JSONB DEFAULT '[]',
    deterrence_effectiveness NUMERIC DEFAULT 0,
    game_tree JSONB DEFAULT '{}',
    nash_equilibrium_outcomes JSONB DEFAULT '[]',
    war_cost_asymmetry NUMERIC DEFAULT 0,
    civilian_impact_score NUMERIC DEFAULT 0,
    resolution_scenarios JSONB DEFAULT '[]',
    historical_analogues JSONB DEFAULT '[]',
    confidence NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. AI ADVERSARIAL DEFENSE NETWORK
CREATE TABLE public.ai_adversarial_defense_network (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    defense_name TEXT NOT NULL,
    defense_type TEXT NOT NULL DEFAULT 'model_hardening',
    threat_landscape JSONB DEFAULT '{}',
    active_threat_actors JSONB DEFAULT '[]',
    attack_surface_map JSONB DEFAULT '{}',
    vulnerability_registry JSONB DEFAULT '[]',
    honeypot_configurations JSONB DEFAULT '[]',
    deception_layers JSONB DEFAULT '[]',
    anomaly_detection_models JSONB DEFAULT '{}',
    behavioral_baselines JSONB DEFAULT '{}',
    drift_detection_config JSONB DEFAULT '{}',
    model_poisoning_defense JSONB DEFAULT '{}',
    data_integrity_proofs JSONB DEFAULT '{}',
    adversarial_training_epochs INTEGER DEFAULT 0,
    robustness_score NUMERIC DEFAULT 0,
    false_positive_rate NUMERIC DEFAULT 0,
    false_negative_rate NUMERIC DEFAULT 0,
    mean_time_to_detect_ms NUMERIC DEFAULT 0,
    mean_time_to_respond_ms NUMERIC DEFAULT 0,
    incident_history JSONB DEFAULT '[]',
    defense_budget_allocation JSONB DEFAULT '{}',
    red_team_results JSONB DEFAULT '[]',
    blue_team_playbooks JSONB DEFAULT '[]',
    purple_team_exercises JSONB DEFAULT '[]',
    zero_day_response_plan JSONB DEFAULT '{}',
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. GEOPOLITICAL PROTOCOL ATTACK MODELING
CREATE TABLE public.geopolitical_protocol_attack (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attack_name TEXT NOT NULL,
    attack_class TEXT NOT NULL DEFAULT 'protocol_exploitation',
    geopolitical_context JSONB DEFAULT '{}',
    attacker_nation_state JSONB DEFAULT '{}',
    attacker_capabilities JSONB DEFAULT '{}',
    attacker_motivation JSONB DEFAULT '{}',
    target_protocol_ids UUID[] DEFAULT '{}',
    target_infrastructure JSONB DEFAULT '{}',
    kill_chain_phases JSONB DEFAULT '[]',
    lateral_movement_paths JSONB DEFAULT '[]',
    persistence_mechanisms JSONB DEFAULT '[]',
    exfiltration_channels JSONB DEFAULT '[]',
    protocol_subversion_vectors JSONB DEFAULT '[]',
    consensus_manipulation_risk NUMERIC DEFAULT 0,
    governance_capture_risk NUMERIC DEFAULT 0,
    economic_coercion_vectors JSONB DEFAULT '[]',
    regulatory_weaponization JSONB DEFAULT '{}',
    diplomatic_leverage JSONB DEFAULT '{}',
    cyber_physical_bridge JSONB DEFAULT '{}',
    attribution_difficulty NUMERIC DEFAULT 0,
    plausible_deniability_score NUMERIC DEFAULT 0,
    countermeasure_portfolio JSONB DEFAULT '[]',
    deterrence_posture JSONB DEFAULT '{}',
    alliance_defense_network JSONB DEFAULT '{}',
    simulation_results JSONB DEFAULT '[]',
    threat_level TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'assessed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. REGULATORY ATTACK SURFACE SCANNER
CREATE TABLE public.regulatory_attack_surface (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scan_name TEXT NOT NULL,
    scan_type TEXT NOT NULL DEFAULT 'compliance_gap',
    jurisdiction TEXT NOT NULL DEFAULT 'EU',
    regulatory_bodies JSONB DEFAULT '[]',
    applicable_regulations JSONB DEFAULT '[]',
    compliance_gaps JSONB DEFAULT '[]',
    enforcement_risk_score NUMERIC DEFAULT 0,
    fine_exposure_estimate NUMERIC DEFAULT 0,
    fine_currency TEXT DEFAULT 'EUR',
    litigation_risk JSONB DEFAULT '{}',
    regulatory_arbitrage_opportunities JSONB DEFAULT '[]',
    cross_jurisdiction_conflicts JSONB DEFAULT '[]',
    pending_legislation_impact JSONB DEFAULT '[]',
    lobbying_landscape JSONB DEFAULT '{}',
    regulatory_capture_indicators JSONB DEFAULT '{}',
    whistleblower_risk JSONB DEFAULT '{}',
    political_risk_factors JSONB DEFAULT '[]',
    media_exposure_risk NUMERIC DEFAULT 0,
    reputational_damage_model JSONB DEFAULT '{}',
    remediation_roadmap JSONB DEFAULT '[]',
    remediation_cost_estimate NUMERIC DEFAULT 0,
    remediation_timeline_days INTEGER DEFAULT 90,
    auto_compliance_rules JSONB DEFAULT '[]',
    last_scan_at TIMESTAMPTZ,
    next_scan_scheduled TIMESTAMPTZ,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. CIVILIZATION RESILIENCE MATRIX
CREATE TABLE public.civilization_resilience_matrix (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resilience_name TEXT NOT NULL,
    domain TEXT NOT NULL DEFAULT 'systemic',
    stress_test_scenarios JSONB DEFAULT '[]',
    shock_absorption_capacity JSONB DEFAULT '{}',
    recovery_time_objective_hours NUMERIC DEFAULT 0,
    recovery_point_objective_hours NUMERIC DEFAULT 0,
    redundancy_map JSONB DEFAULT '{}',
    single_points_of_failure JSONB DEFAULT '[]',
    cascade_failure_model JSONB DEFAULT '{}',
    antifragility_score NUMERIC DEFAULT 0,
    hormesis_zones JSONB DEFAULT '{}',
    adaptive_capacity JSONB DEFAULT '{}',
    transformative_capacity JSONB DEFAULT '{}',
    social_cohesion_index NUMERIC DEFAULT 0,
    institutional_trust_index NUMERIC DEFAULT 0,
    economic_buffer_capacity JSONB DEFAULT '{}',
    energy_resilience JSONB DEFAULT '{}',
    food_security_index NUMERIC DEFAULT 0,
    supply_chain_resilience JSONB DEFAULT '{}',
    digital_infrastructure_resilience JSONB DEFAULT '{}',
    climate_adaptation_readiness NUMERIC DEFAULT 0,
    pandemic_preparedness JSONB DEFAULT '{}',
    geopolitical_stability_index NUMERIC DEFAULT 0,
    civilizational_entropy NUMERIC DEFAULT 0,
    collapse_probability_30y NUMERIC DEFAULT 0,
    regeneration_potential NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. PROTOCOL IMMUNE SYSTEM
CREATE TABLE public.protocol_immune_system (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    immune_name TEXT NOT NULL,
    immune_type TEXT NOT NULL DEFAULT 'adaptive',
    pathogen_signatures JSONB DEFAULT '[]',
    antibody_rules JSONB DEFAULT '[]',
    innate_defenses JSONB DEFAULT '{}',
    adaptive_memory JSONB DEFAULT '{}',
    threat_recognition_model JSONB DEFAULT '{}',
    autoimmune_prevention JSONB DEFAULT '{}',
    tolerance_thresholds JSONB DEFAULT '{}',
    inflammatory_response_config JSONB DEFAULT '{}',
    quarantine_protocols JSONB DEFAULT '[]',
    vaccination_registry JSONB DEFAULT '[]',
    herd_immunity_threshold NUMERIC DEFAULT 0,
    immune_evasion_patterns JSONB DEFAULT '[]',
    mutation_tracking JSONB DEFAULT '{}',
    cross_immunity_map JSONB DEFAULT '{}',
    cytokine_storm_prevention JSONB DEFAULT '{}',
    immune_fatigue_monitor JSONB DEFAULT '{}',
    recovery_protocols JSONB DEFAULT '[]',
    post_infection_hardening JSONB DEFAULT '[]',
    threat_intelligence_feeds JSONB DEFAULT '[]',
    collaborative_immunity_network UUID[] DEFAULT '{}',
    last_activation_at TIMESTAMPTZ,
    total_threats_neutralized BIGINT DEFAULT 0,
    false_alarm_rate NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'vigilant',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.economic_warfare_simulation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_adversarial_defense_network ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geopolitical_protocol_attack ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regulatory_attack_surface ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civilization_resilience_matrix ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.protocol_immune_system ENABLE ROW LEVEL SECURITY;

-- Admin-only RLS
CREATE POLICY "Admin access for economic_warfare_simulation" ON public.economic_warfare_simulation FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for ai_adversarial_defense_network" ON public.ai_adversarial_defense_network FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for geopolitical_protocol_attack" ON public.geopolitical_protocol_attack FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for regulatory_attack_surface" ON public.regulatory_attack_surface FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for civilization_resilience_matrix" ON public.civilization_resilience_matrix FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for protocol_immune_system" ON public.protocol_immune_system FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Indexes
CREATE INDEX idx_warfare_sim_type ON public.economic_warfare_simulation(warfare_type);
CREATE INDEX idx_warfare_sim_status ON public.economic_warfare_simulation(status);
CREATE INDEX idx_adversarial_defense_type ON public.ai_adversarial_defense_network(defense_type);
CREATE INDEX idx_geo_attack_class ON public.geopolitical_protocol_attack(attack_class);
CREATE INDEX idx_geo_attack_threat ON public.geopolitical_protocol_attack(threat_level);
CREATE INDEX idx_reg_surface_jurisdiction ON public.regulatory_attack_surface(jurisdiction);
CREATE INDEX idx_reg_surface_status ON public.regulatory_attack_surface(status);
CREATE INDEX idx_resilience_domain ON public.civilization_resilience_matrix(domain);
CREATE INDEX idx_immune_type ON public.protocol_immune_system(immune_type);
CREATE INDEX idx_immune_status ON public.protocol_immune_system(status);
