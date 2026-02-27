
-- ============================================================
-- KERNEL v11: SELF-EVOLVING CIVILIZATION INTELLIGENCE LAYER
-- A+B+C Fusion: Institutional Evolution + Sovereign Adoption + Agent Civilization
-- ============================================================

-- 1. INSTITUTIONAL EVOLUTION ENGINE
-- Governance mutation, policy evolution, safety-guarded self-modification
CREATE TABLE public.institutional_evolution_engine (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evolution_name TEXT NOT NULL,
    evolution_type TEXT NOT NULL DEFAULT 'policy_mutation',
    parent_institution_id UUID REFERENCES public.institutional_evolution_engine(id),
    genome JSONB NOT NULL DEFAULT '{}',
    mutation_log JSONB DEFAULT '[]',
    selection_pressure JSONB DEFAULT '{}',
    fitness_function JSONB DEFAULT '{}',
    fitness_score NUMERIC DEFAULT 0,
    generation INTEGER DEFAULT 0,
    lineage_hash TEXT,
    survival_conditions JSONB DEFAULT '{}',
    extinction_triggers JSONB DEFAULT '{}',
    crossover_partners UUID[] DEFAULT '{}',
    adaptation_velocity NUMERIC DEFAULT 0,
    environmental_context JSONB DEFAULT '{}',
    safety_constraints JSONB DEFAULT '{}',
    mutation_rate NUMERIC DEFAULT 0.01,
    max_mutation_magnitude NUMERIC DEFAULT 0.1,
    rollback_genome JSONB,
    governance_approval_required BOOLEAN DEFAULT true,
    approved_by TEXT,
    approved_at TIMESTAMPTZ,
    status TEXT DEFAULT 'candidate',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. SOVEREIGN ADOPTION PROTOCOL
-- Central bank API, regulatory integration, enterprise onboarding
CREATE TABLE public.sovereign_adoption_protocol (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sovereign_entity_name TEXT NOT NULL,
    entity_type TEXT NOT NULL DEFAULT 'central_bank',
    jurisdiction TEXT NOT NULL DEFAULT 'EU',
    iso_country_code TEXT,
    regulatory_framework TEXT[] DEFAULT '{}',
    integration_tier TEXT DEFAULT 'sandbox',
    api_access_level TEXT DEFAULT 'read_only',
    api_endpoints JSONB DEFAULT '{}',
    authentication_protocol TEXT DEFAULT 'mTLS',
    data_sovereignty_policy JSONB DEFAULT '{}',
    compliance_certifications TEXT[] DEFAULT '{}',
    onboarding_stage TEXT DEFAULT 'discovery',
    onboarding_checklist JSONB DEFAULT '[]',
    technical_requirements JSONB DEFAULT '{}',
    sla_terms JSONB DEFAULT '{}',
    data_residency_region TEXT,
    encryption_standard TEXT DEFAULT 'AES-256-GCM',
    audit_frequency TEXT DEFAULT 'quarterly',
    escalation_contacts JSONB DEFAULT '[]',
    contract_value NUMERIC DEFAULT 0,
    contract_currency TEXT DEFAULT 'EUR',
    contract_start DATE,
    contract_end DATE,
    renewal_terms JSONB DEFAULT '{}',
    risk_classification TEXT DEFAULT 'high',
    incident_response_plan JSONB DEFAULT '{}',
    last_audit_at TIMESTAMPTZ,
    last_penetration_test_at TIMESTAMPTZ,
    status TEXT DEFAULT 'prospect',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. AGENT CIVILIZATION NETWORK
-- Financial internet protocol, AI economic agents, protocol society
CREATE TABLE public.agent_civilization_network (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    network_name TEXT NOT NULL,
    network_type TEXT NOT NULL DEFAULT 'economic_protocol',
    topology TEXT DEFAULT 'mesh',
    protocol_version TEXT DEFAULT '1.0.0',
    consensus_algorithm TEXT DEFAULT 'byzantine_fault_tolerant',
    member_agent_ids UUID[] DEFAULT '{}',
    network_capacity INTEGER DEFAULT 1000,
    current_throughput NUMERIC DEFAULT 0,
    peak_throughput NUMERIC DEFAULT 0,
    latency_p50_ms NUMERIC DEFAULT 0,
    latency_p99_ms NUMERIC DEFAULT 0,
    total_value_routed NUMERIC DEFAULT 0,
    total_transactions BIGINT DEFAULT 0,
    settlement_finality_ms NUMERIC DEFAULT 0,
    cross_network_bridges JSONB DEFAULT '[]',
    interoperability_protocols TEXT[] DEFAULT '{}',
    economic_model JSONB DEFAULT '{}',
    incentive_structure JSONB DEFAULT '{}',
    fee_schedule JSONB DEFAULT '{}',
    governance_model JSONB DEFAULT '{}',
    upgrade_mechanism TEXT DEFAULT 'governance_vote',
    fork_policy JSONB DEFAULT '{}',
    security_model JSONB DEFAULT '{}',
    attack_resistance_score NUMERIC DEFAULT 0,
    network_health_score NUMERIC DEFAULT 0,
    decentralization_index NUMERIC DEFAULT 0,
    nakamoto_coefficient INTEGER DEFAULT 0,
    status TEXT DEFAULT 'bootstrapping',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. PROTOCOL SOCIETY GOVERNANCE
-- Multi-society protocol evolution, constitutional amendments
CREATE TABLE public.protocol_society_governance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    society_name TEXT NOT NULL,
    constitutional_hash TEXT,
    founding_charter JSONB DEFAULT '{}',
    amendment_history JSONB DEFAULT '[]',
    governance_epochs JSONB DEFAULT '[]',
    current_epoch INTEGER DEFAULT 0,
    voting_power_distribution JSONB DEFAULT '{}',
    total_voting_power NUMERIC DEFAULT 0,
    quorum_threshold NUMERIC DEFAULT 0.67,
    supermajority_threshold NUMERIC DEFAULT 0.75,
    constitutional_amendment_threshold NUMERIC DEFAULT 0.9,
    active_proposals INTEGER DEFAULT 0,
    total_proposals INTEGER DEFAULT 0,
    passed_proposals INTEGER DEFAULT 0,
    rejected_proposals INTEGER DEFAULT 0,
    delegation_graph JSONB DEFAULT '{}',
    power_concentration_gini NUMERIC DEFAULT 0,
    participation_rate NUMERIC DEFAULT 0,
    legitimacy_score NUMERIC DEFAULT 0,
    dispute_resolution_protocol JSONB DEFAULT '{}',
    secession_rules JSONB DEFAULT '{}',
    merger_rules JSONB DEFAULT '{}',
    inter_society_treaties JSONB DEFAULT '[]',
    evolution_pressure JSONB DEFAULT '{}',
    cultural_genome JSONB DEFAULT '{}',
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. CIVILIZATIONAL INTELLIGENCE MESH
-- Cross-domain intelligence fusion, predictive civilization modeling
CREATE TABLE public.civilizational_intelligence_mesh (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    intelligence_name TEXT NOT NULL,
    intelligence_type TEXT NOT NULL DEFAULT 'strategic_forecast',
    source_domains TEXT[] DEFAULT '{}',
    fusion_algorithm TEXT DEFAULT 'bayesian_ensemble',
    input_signals JSONB DEFAULT '[]',
    signal_weights JSONB DEFAULT '{}',
    signal_quality_scores JSONB DEFAULT '{}',
    forecast_horizon_days INTEGER DEFAULT 365,
    confidence_interval NUMERIC DEFAULT 0.95,
    prediction JSONB DEFAULT '{}',
    prediction_accuracy_history JSONB DEFAULT '[]',
    brier_score NUMERIC,
    calibration_curve JSONB DEFAULT '{}',
    geopolitical_risk_vector JSONB DEFAULT '{}',
    economic_momentum_vector JSONB DEFAULT '{}',
    technological_disruption_vector JSONB DEFAULT '{}',
    climate_impact_vector JSONB DEFAULT '{}',
    demographic_shift_vector JSONB DEFAULT '{}',
    composite_civilization_index NUMERIC DEFAULT 0,
    tipping_point_proximity JSONB DEFAULT '{}',
    intervention_recommendations JSONB DEFAULT '[]',
    decision_support_output JSONB DEFAULT '{}',
    consumer_agent_ids UUID[] DEFAULT '{}',
    last_updated_at TIMESTAMPTZ,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. ECONOMIC PROTOCOL EVOLUTION
-- Policy mutation simulation, multi-society protocol evolution
CREATE TABLE public.economic_protocol_evolution (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    protocol_name TEXT NOT NULL,
    protocol_domain TEXT NOT NULL DEFAULT 'monetary_policy',
    version_major INTEGER DEFAULT 1,
    version_minor INTEGER DEFAULT 0,
    version_patch INTEGER DEFAULT 0,
    parent_protocol_id UUID REFERENCES public.economic_protocol_evolution(id),
    specification JSONB NOT NULL DEFAULT '{}',
    formal_verification_status TEXT DEFAULT 'unverified',
    formal_proof_hash TEXT,
    backward_compatible BOOLEAN DEFAULT true,
    migration_path JSONB DEFAULT '{}',
    adoption_rate NUMERIC DEFAULT 0,
    adopting_entities UUID[] DEFAULT '{}',
    performance_benchmarks JSONB DEFAULT '{}',
    security_audit_results JSONB DEFAULT '{}',
    economic_impact_assessment JSONB DEFAULT '{}',
    game_theoretic_analysis JSONB DEFAULT '{}',
    nash_equilibria JSONB DEFAULT '[]',
    mechanism_design_properties JSONB DEFAULT '{}',
    incentive_compatibility BOOLEAN DEFAULT true,
    strategy_proofness BOOLEAN DEFAULT false,
    welfare_theorem_compliance JSONB DEFAULT '{}',
    evolution_fitness NUMERIC DEFAULT 0,
    mutation_candidates JSONB DEFAULT '[]',
    a_b_test_results JSONB DEFAULT '{}',
    deprecation_date DATE,
    sunset_policy JSONB DEFAULT '{}',
    status TEXT DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.institutional_evolution_engine ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sovereign_adoption_protocol ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_civilization_network ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.protocol_society_governance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civilizational_intelligence_mesh ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economic_protocol_evolution ENABLE ROW LEVEL SECURITY;

-- RLS Policies (admin-only for sovereign infrastructure)
CREATE POLICY "Admin access for institutional_evolution_engine" ON public.institutional_evolution_engine FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for sovereign_adoption_protocol" ON public.sovereign_adoption_protocol FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for agent_civilization_network" ON public.agent_civilization_network FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for protocol_society_governance" ON public.protocol_society_governance FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for civilizational_intelligence_mesh" ON public.civilizational_intelligence_mesh FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for economic_protocol_evolution" ON public.economic_protocol_evolution FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Indexes
CREATE INDEX idx_evolution_engine_status ON public.institutional_evolution_engine(status);
CREATE INDEX idx_evolution_engine_generation ON public.institutional_evolution_engine(generation);
CREATE INDEX idx_sovereign_adoption_jurisdiction ON public.sovereign_adoption_protocol(jurisdiction);
CREATE INDEX idx_sovereign_adoption_status ON public.sovereign_adoption_protocol(status);
CREATE INDEX idx_agent_civ_network_status ON public.agent_civilization_network(status);
CREATE INDEX idx_protocol_society_status ON public.protocol_society_governance(status);
CREATE INDEX idx_civ_intelligence_type ON public.civilizational_intelligence_mesh(intelligence_type);
CREATE INDEX idx_protocol_evolution_domain ON public.economic_protocol_evolution(protocol_domain);
CREATE INDEX idx_protocol_evolution_status ON public.economic_protocol_evolution(status);
