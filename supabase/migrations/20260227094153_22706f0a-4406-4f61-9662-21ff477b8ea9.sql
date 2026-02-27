
-- ============================================================
-- KERNEL v13: AUTONOMOUS CIVILIZATION CONTROL ECONOMY
-- Agent-driven policy negotiation + MPC civilization control + institutional economy loop
-- ============================================================

-- 1. CIVILIZATION MARKET OPERATING LAYER
CREATE TABLE public.civilization_market_layer (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    market_name TEXT NOT NULL,
    market_type TEXT NOT NULL DEFAULT 'policy_futures',
    asset_classes JSONB DEFAULT '[]',
    price_discovery_mechanism TEXT DEFAULT 'continuous_double_auction',
    clearing_protocol TEXT DEFAULT 'real_time_gross',
    settlement_finality TEXT DEFAULT 'T+0',
    market_microstructure JSONB DEFAULT '{}',
    order_book_depth JSONB DEFAULT '{}',
    liquidity_pools JSONB DEFAULT '[]',
    market_maker_agents UUID[] DEFAULT '{}',
    volatility_surface JSONB DEFAULT '{}',
    implied_probability_distribution JSONB DEFAULT '{}',
    information_efficiency_score NUMERIC DEFAULT 0,
    manipulation_detection JSONB DEFAULT '{}',
    circuit_breaker_config JSONB DEFAULT '{}',
    cross_market_correlations JSONB DEFAULT '{}',
    systemic_risk_contribution NUMERIC DEFAULT 0,
    regulatory_oversight_config JSONB DEFAULT '{}',
    total_volume_24h NUMERIC DEFAULT 0,
    total_open_interest NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. SOVEREIGN AI TREATY NEGOTIATION AGENTS
CREATE TABLE public.sovereign_treaty_negotiation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    negotiation_name TEXT NOT NULL,
    negotiation_type TEXT DEFAULT 'bilateral_treaty',
    party_profiles JSONB DEFAULT '[]',
    negotiation_agenda JSONB DEFAULT '[]',
    initial_positions JSONB DEFAULT '{}',
    current_positions JSONB DEFAULT '{}',
    concession_history JSONB DEFAULT '[]',
    batna_analysis JSONB DEFAULT '{}',
    zopa_estimate JSONB DEFAULT '{}',
    pareto_frontier JSONB DEFAULT '[]',
    nash_bargaining_solution JSONB DEFAULT '{}',
    fairness_criteria JSONB DEFAULT '{}',
    power_asymmetry_index NUMERIC DEFAULT 0,
    information_asymmetry JSONB DEFAULT '{}',
    trust_building_measures JSONB DEFAULT '[]',
    commitment_mechanisms JSONB DEFAULT '[]',
    enforcement_protocol JSONB DEFAULT '{}',
    dispute_escalation_path JSONB DEFAULT '[]',
    deadline_pressure JSONB DEFAULT '{}',
    cultural_adaptation JSONB DEFAULT '{}',
    ai_mediator_config JSONB DEFAULT '{}',
    human_override_points JSONB DEFAULT '[]',
    round_count INTEGER DEFAULT 0,
    agreement_draft JSONB DEFAULT '{}',
    ratification_status JSONB DEFAULT '{}',
    status TEXT DEFAULT 'preparing',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. MODEL PREDICTIVE CONTROL — CIVILIZATION LEVEL
CREATE TABLE public.civilization_mpc_controller (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    controller_name TEXT NOT NULL,
    control_domain TEXT NOT NULL DEFAULT 'macroeconomic_stability',
    state_variables JSONB DEFAULT '[]',
    control_inputs JSONB DEFAULT '[]',
    disturbance_model JSONB DEFAULT '{}',
    system_dynamics_model JSONB DEFAULT '{}',
    prediction_horizon_periods INTEGER DEFAULT 12,
    control_horizon_periods INTEGER DEFAULT 4,
    objective_function JSONB DEFAULT '{}',
    constraint_set JSONB DEFAULT '[]',
    weighting_matrices JSONB DEFAULT '{}',
    kalman_filter_config JSONB DEFAULT '{}',
    state_estimation JSONB DEFAULT '{}',
    optimal_trajectory JSONB DEFAULT '[]',
    control_signal_history JSONB DEFAULT '[]',
    tracking_error JSONB DEFAULT '{}',
    robustness_margin NUMERIC DEFAULT 0,
    stability_guarantee JSONB DEFAULT '{}',
    lyapunov_function JSONB DEFAULT '{}',
    controllability_matrix JSONB DEFAULT '{}',
    observability_matrix JSONB DEFAULT '{}',
    model_uncertainty JSONB DEFAULT '{}',
    adaptive_gain JSONB DEFAULT '{}',
    human_authority_boundary JSONB DEFAULT '{}',
    last_optimization_at TIMESTAMPTZ,
    solver_time_ms NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'calibrating',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. AUTONOMOUS INSTITUTIONAL ECONOMY
CREATE TABLE public.autonomous_institutional_economy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_name TEXT NOT NULL,
    institution_type TEXT DEFAULT 'autonomous_central_bank',
    mandate JSONB DEFAULT '{}',
    policy_instruments JSONB DEFAULT '[]',
    decision_algorithm TEXT DEFAULT 'taylor_rule_extended',
    autonomy_level TEXT DEFAULT 'supervised',
    budget_authority JSONB DEFAULT '{}',
    revenue_streams JSONB DEFAULT '[]',
    expenditure_rules JSONB DEFAULT '{}',
    reserve_requirements JSONB DEFAULT '{}',
    interinstitutional_contracts JSONB DEFAULT '[]',
    performance_kpis JSONB DEFAULT '[]',
    accountability_framework JSONB DEFAULT '{}',
    transparency_protocol JSONB DEFAULT '{}',
    democratic_oversight JSONB DEFAULT '{}',
    sunset_clause JSONB DEFAULT '{}',
    emergency_powers JSONB DEFAULT '{}',
    constitutional_limits JSONB DEFAULT '{}',
    agent_workforce JSONB DEFAULT '[]',
    total_assets_managed NUMERIC DEFAULT 0,
    total_liabilities NUMERIC DEFAULT 0,
    solvency_ratio NUMERIC DEFAULT 0,
    credibility_index NUMERIC DEFAULT 0,
    public_trust_score NUMERIC DEFAULT 0,
    last_policy_action_at TIMESTAMPTZ,
    status TEXT DEFAULT 'establishing',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. MACRO STABILIZATION FEEDBACK LOOP
CREATE TABLE public.macro_stabilization_loop (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    loop_name TEXT NOT NULL,
    loop_type TEXT DEFAULT 'negative_feedback',
    target_variable TEXT NOT NULL,
    target_value NUMERIC DEFAULT 0,
    current_value NUMERIC DEFAULT 0,
    error_signal NUMERIC DEFAULT 0,
    proportional_gain NUMERIC DEFAULT 1.0,
    integral_gain NUMERIC DEFAULT 0.1,
    derivative_gain NUMERIC DEFAULT 0.01,
    pid_output NUMERIC DEFAULT 0,
    actuator_config JSONB DEFAULT '{}',
    sensor_config JSONB DEFAULT '{}',
    dead_zone JSONB DEFAULT '{}',
    saturation_limits JSONB DEFAULT '{}',
    time_delay_periods INTEGER DEFAULT 1,
    transmission_mechanism JSONB DEFAULT '{}',
    feedback_strength NUMERIC DEFAULT 0,
    loop_gain NUMERIC DEFAULT 0,
    phase_margin_degrees NUMERIC DEFAULT 0,
    gain_margin_db NUMERIC DEFAULT 0,
    stability_status TEXT DEFAULT 'stable',
    oscillation_detected BOOLEAN DEFAULT false,
    damping_ratio NUMERIC DEFAULT 0,
    natural_frequency NUMERIC DEFAULT 0,
    bode_analysis JSONB DEFAULT '{}',
    nyquist_analysis JSONB DEFAULT '{}',
    root_locus JSONB DEFAULT '{}',
    cascaded_loops JSONB DEFAULT '[]',
    cross_coupling JSONB DEFAULT '{}',
    last_sample_at TIMESTAMPTZ,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. CIVILIZATION DECISION INTELLIGENCE DASHBOARD
CREATE TABLE public.civilization_decision_dashboard (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dashboard_name TEXT NOT NULL,
    dashboard_type TEXT DEFAULT 'strategic_command',
    data_sources JSONB DEFAULT '[]',
    kpi_definitions JSONB DEFAULT '[]',
    alert_rules JSONB DEFAULT '[]',
    decision_trees JSONB DEFAULT '[]',
    scenario_comparisons JSONB DEFAULT '[]',
    real_time_feeds JSONB DEFAULT '[]',
    historical_trends JSONB DEFAULT '{}',
    predictive_overlays JSONB DEFAULT '[]',
    causal_maps JSONB DEFAULT '[]',
    stakeholder_views JSONB DEFAULT '{}',
    access_control JSONB DEFAULT '{}',
    briefing_templates JSONB DEFAULT '[]',
    automated_reports JSONB DEFAULT '[]',
    decision_log JSONB DEFAULT '[]',
    action_tracking JSONB DEFAULT '[]',
    outcome_attribution JSONB DEFAULT '{}',
    cognitive_load_optimization JSONB DEFAULT '{}',
    information_hierarchy JSONB DEFAULT '{}',
    drill_down_paths JSONB DEFAULT '[]',
    what_if_engine_config JSONB DEFAULT '{}',
    collaboration_spaces JSONB DEFAULT '[]',
    last_viewed_at TIMESTAMPTZ,
    viewer_count INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.civilization_market_layer ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sovereign_treaty_negotiation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civilization_mpc_controller ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.autonomous_institutional_economy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.macro_stabilization_loop ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civilization_decision_dashboard ENABLE ROW LEVEL SECURITY;

-- Admin-only RLS
CREATE POLICY "Admin access for civilization_market_layer" ON public.civilization_market_layer FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for sovereign_treaty_negotiation" ON public.sovereign_treaty_negotiation FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for civilization_mpc_controller" ON public.civilization_mpc_controller FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for autonomous_institutional_economy" ON public.autonomous_institutional_economy FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for macro_stabilization_loop" ON public.macro_stabilization_loop FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin access for civilization_decision_dashboard" ON public.civilization_decision_dashboard FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Indexes
CREATE INDEX idx_civ_market_type ON public.civilization_market_layer(market_type);
CREATE INDEX idx_civ_market_status ON public.civilization_market_layer(status);
CREATE INDEX idx_treaty_neg_type ON public.sovereign_treaty_negotiation(negotiation_type);
CREATE INDEX idx_treaty_neg_status ON public.sovereign_treaty_negotiation(status);
CREATE INDEX idx_mpc_domain ON public.civilization_mpc_controller(control_domain);
CREATE INDEX idx_mpc_status ON public.civilization_mpc_controller(status);
CREATE INDEX idx_auto_inst_type ON public.autonomous_institutional_economy(institution_type);
CREATE INDEX idx_auto_inst_status ON public.autonomous_institutional_economy(status);
CREATE INDEX idx_macro_loop_type ON public.macro_stabilization_loop(loop_type);
CREATE INDEX idx_macro_loop_stability ON public.macro_stabilization_loop(stability_status);
CREATE INDEX idx_civ_dashboard_type ON public.civilization_decision_dashboard(dashboard_type);
