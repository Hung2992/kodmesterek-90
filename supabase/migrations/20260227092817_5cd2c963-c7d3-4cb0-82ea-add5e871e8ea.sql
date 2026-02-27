
-- Sovereign Financial OS Kernel v8: Autonomous Institutional Coordination Layer
-- Central bank coordination, multi-sovereign settlement governance, global economic policy simulation

-- 1. Central Bank Coordination AI
CREATE TABLE public.central_bank_coordination (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  coordination_name TEXT NOT NULL,
  coordination_type TEXT NOT NULL DEFAULT 'monetary_policy_sync',
  participating_institutions JSONB NOT NULL DEFAULT '[]',
  lead_institution TEXT,
  policy_domain TEXT NOT NULL DEFAULT 'monetary',
  coordination_objective JSONB NOT NULL DEFAULT '{}',
  
  -- Monetary policy coordination
  interest_rate_corridor JSONB,
  reserve_requirement_harmonization JSONB,
  currency_swap_arrangements JSONB,
  liquidity_facility_terms JSONB,
  
  -- Communication protocol
  communication_protocol TEXT DEFAULT 'bilateral',
  encryption_level TEXT DEFAULT 'sovereign_grade',
  message_format TEXT DEFAULT 'ISO_20022',
  diplomatic_channel_id TEXT,
  
  -- Decision framework
  decision_framework TEXT DEFAULT 'consensus',
  voting_weights JSONB,
  veto_holders TEXT[],
  quorum_threshold NUMERIC DEFAULT 0.67,
  escalation_protocol JSONB,
  
  -- Coordination outcomes
  agreed_actions JSONB,
  implementation_timeline JSONB,
  compliance_monitoring JSONB,
  effectiveness_metrics JSONB,
  spillover_analysis JSONB,
  
  -- Status
  status TEXT DEFAULT 'proposed',
  initiated_at TIMESTAMPTZ,
  concluded_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.central_bank_coordination ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin full access on central_bank_coordination" ON public.central_bank_coordination FOR ALL USING (true) WITH CHECK (true);

-- 2. Multi-Sovereign Settlement Governance
CREATE TABLE public.sovereign_settlement_governance (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  settlement_name TEXT NOT NULL,
  settlement_type TEXT NOT NULL DEFAULT 'cross_border_rtgs',
  
  -- Participating sovereigns
  participating_jurisdictions TEXT[] NOT NULL DEFAULT '{}',
  governing_law TEXT NOT NULL DEFAULT 'international',
  treaty_reference TEXT,
  bilateral_agreements JSONB,
  
  -- Settlement mechanics
  settlement_currency TEXT DEFAULT 'SDR',
  settlement_mechanism TEXT DEFAULT 'PvP',
  netting_protocol TEXT DEFAULT 'multilateral',
  collateral_framework JSONB,
  default_waterfall JSONB,
  
  -- Risk sharing
  loss_sharing_arrangement JSONB,
  systemic_risk_contribution JSONB,
  stress_test_results JSONB,
  recovery_plan JSONB,
  resolution_protocol JSONB,
  
  -- Governance structure
  oversight_committee JSONB,
  dispute_resolution_mechanism TEXT DEFAULT 'arbitration',
  rule_change_procedure JSONB,
  emergency_procedures JSONB,
  
  -- Operational metrics
  daily_settlement_volume NUMERIC DEFAULT 0,
  settlement_success_rate NUMERIC DEFAULT 100,
  avg_settlement_time_ms BIGINT,
  failed_settlements_30d INTEGER DEFAULT 0,
  
  -- Compliance
  fsb_compliance_status TEXT DEFAULT 'compliant',
  pfmi_assessment JSONB,
  
  status TEXT DEFAULT 'active',
  effective_from TIMESTAMPTZ DEFAULT now(),
  effective_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sovereign_settlement_governance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin full access on sovereign_settlement_governance" ON public.sovereign_settlement_governance FOR ALL USING (true) WITH CHECK (true);

-- 3. Global Economic Policy Simulation
CREATE TABLE public.global_policy_simulation (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  simulation_name TEXT NOT NULL,
  simulation_type TEXT NOT NULL DEFAULT 'macro_policy_impact',
  
  -- Scenario definition
  scenario_definition JSONB NOT NULL DEFAULT '{}',
  policy_instruments JSONB NOT NULL DEFAULT '[]',
  exogenous_shocks JSONB,
  geopolitical_assumptions JSONB,
  
  -- Model configuration
  model_framework TEXT DEFAULT 'DSGE_open_economy',
  calibration_data JSONB,
  time_horizon_quarters INTEGER DEFAULT 20,
  monte_carlo_paths INTEGER DEFAULT 10000,
  
  -- Multi-country modeling
  country_models JSONB,
  trade_linkage_matrix JSONB,
  financial_contagion_network JSONB,
  migration_flow_model JSONB,
  
  -- Results
  gdp_impact_by_country JSONB,
  inflation_trajectories JSONB,
  employment_effects JSONB,
  trade_balance_shifts JSONB,
  capital_flow_projections JSONB,
  exchange_rate_dynamics JSONB,
  welfare_analysis JSONB,
  
  -- Risk assessment
  tail_risk_scenarios JSONB,
  contagion_probability NUMERIC,
  systemic_fragility_index NUMERIC,
  policy_reversal_risk NUMERIC,
  
  -- Recommendations
  optimal_policy_mix JSONB,
  coordination_gains JSONB,
  pareto_improvements JSONB,
  
  status TEXT DEFAULT 'pending',
  requested_by TEXT,
  completed_at TIMESTAMPTZ,
  execution_time_ms BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.global_policy_simulation ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin full access on global_policy_simulation" ON public.global_policy_simulation FOR ALL USING (true) WITH CHECK (true);

-- 4. Institutional Agreement Network
CREATE TABLE public.institutional_agreement_network (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agreement_name TEXT NOT NULL,
  agreement_type TEXT NOT NULL DEFAULT 'bilateral_framework',
  
  -- Parties
  party_a_institution JSONB NOT NULL,
  party_b_institution JSONB NOT NULL,
  guarantors JSONB,
  observers JSONB,
  
  -- Agreement terms
  governing_framework TEXT DEFAULT 'ISDA_2002',
  master_agreement_type TEXT,
  schedule_terms JSONB,
  credit_support_annex JSONB,
  
  -- Netting & collateral
  netting_agreement_type TEXT DEFAULT 'close_out_netting',
  eligible_collateral JSONB,
  margin_methodology TEXT DEFAULT 'SIMM',
  initial_margin NUMERIC DEFAULT 0,
  variation_margin NUMERIC DEFAULT 0,
  threshold_amount NUMERIC,
  minimum_transfer_amount NUMERIC,
  
  -- Cross-default provisions
  cross_default_triggers JSONB,
  acceleration_events JSONB,
  force_majeure_clauses JSONB,
  
  -- Relationship metrics
  relationship_score NUMERIC DEFAULT 50,
  counterparty_risk_rating TEXT,
  exposure_at_default NUMERIC DEFAULT 0,
  potential_future_exposure NUMERIC DEFAULT 0,
  credit_value_adjustment NUMERIC DEFAULT 0,
  
  -- Lifecycle
  executed_at TIMESTAMPTZ,
  effective_date TIMESTAMPTZ,
  termination_date TIMESTAMPTZ,
  last_amended_at TIMESTAMPTZ,
  amendment_count INTEGER DEFAULT 0,
  
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.institutional_agreement_network ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin full access on institutional_agreement_network" ON public.institutional_agreement_network FOR ALL USING (true) WITH CHECK (true);

-- 5. Geopolitical Risk Intelligence
CREATE TABLE public.geopolitical_risk_intelligence (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  risk_name TEXT NOT NULL,
  risk_category TEXT NOT NULL DEFAULT 'sanctions',
  
  -- Risk identification
  affected_jurisdictions TEXT[] NOT NULL DEFAULT '{}',
  risk_source TEXT,
  trigger_events JSONB,
  probability_assessment NUMERIC DEFAULT 0.5,
  
  -- Impact modeling
  economic_impact_estimate JSONB,
  trade_disruption_score NUMERIC,
  financial_contagion_risk NUMERIC,
  supply_chain_impact JSONB,
  energy_market_impact JSONB,
  
  -- Sanctions intelligence
  sanctions_regime TEXT,
  sanctioned_entities JSONB,
  secondary_sanctions_risk BOOLEAN DEFAULT false,
  evasion_typologies JSONB,
  
  -- Scenario analysis
  scenarios JSONB,
  base_case_outcome JSONB,
  worst_case_outcome JSONB,
  best_case_outcome JSONB,
  
  -- Mitigation
  hedging_strategies JSONB,
  diversification_options JSONB,
  contingency_plans JSONB,
  early_warning_indicators JSONB,
  
  -- Monitoring
  monitoring_frequency TEXT DEFAULT 'daily',
  last_assessed_at TIMESTAMPTZ,
  alert_threshold NUMERIC DEFAULT 0.7,
  current_alert_level TEXT DEFAULT 'green',
  
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.geopolitical_risk_intelligence ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin full access on geopolitical_risk_intelligence" ON public.geopolitical_risk_intelligence FOR ALL USING (true) WITH CHECK (true);

-- 6. Supranational Protocol Engine
CREATE TABLE public.supranational_protocol_engine (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  protocol_name TEXT NOT NULL,
  protocol_type TEXT NOT NULL DEFAULT 'monetary_cooperation',
  
  -- Protocol definition
  protocol_version TEXT DEFAULT '1.0',
  specification JSONB NOT NULL DEFAULT '{}',
  ratifying_parties TEXT[] DEFAULT '{}',
  minimum_ratifications INTEGER DEFAULT 2,
  
  -- Coordination mechanics
  coordination_frequency TEXT DEFAULT 'quarterly',
  information_sharing_rules JSONB,
  joint_intervention_triggers JSONB,
  burden_sharing_formula JSONB,
  
  -- Monetary cooperation
  exchange_rate_mechanism JSONB,
  reserve_pooling_arrangement JSONB,
  swap_line_network JSONB,
  lender_of_last_resort_provisions JSONB,
  
  -- Trade protocol
  tariff_schedule JSONB,
  rules_of_origin JSONB,
  dispute_settlement_mechanism JSONB,
  safeguard_measures JSONB,
  
  -- Digital infrastructure
  interoperability_standards JSONB,
  data_sharing_framework JSONB,
  digital_identity_mutual_recognition JSONB,
  cbdc_bridge_protocol JSONB,
  
  -- Compliance & enforcement
  compliance_assessment_framework JSONB,
  enforcement_mechanisms JSONB,
  peer_review_schedule JSONB,
  technical_assistance_provisions JSONB,
  
  -- Performance
  protocol_effectiveness_score NUMERIC DEFAULT 0,
  participation_rate NUMERIC DEFAULT 100,
  compliance_rate NUMERIC DEFAULT 100,
  
  status TEXT DEFAULT 'draft',
  ratified_at TIMESTAMPTZ,
  effective_from TIMESTAMPTZ,
  sunset_clause TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.supranational_protocol_engine ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin full access on supranational_protocol_engine" ON public.supranational_protocol_engine FOR ALL USING (true) WITH CHECK (true);

-- Indexes
CREATE INDEX idx_central_bank_coord_status ON public.central_bank_coordination(status);
CREATE INDEX idx_central_bank_coord_type ON public.central_bank_coordination(coordination_type);
CREATE INDEX idx_sovereign_settlement_status ON public.sovereign_settlement_governance(status);
CREATE INDEX idx_global_policy_sim_status ON public.global_policy_simulation(status);
CREATE INDEX idx_global_policy_sim_type ON public.global_policy_simulation(simulation_type);
CREATE INDEX idx_inst_agreement_status ON public.institutional_agreement_network(status);
CREATE INDEX idx_geopolitical_risk_category ON public.geopolitical_risk_intelligence(risk_category);
CREATE INDEX idx_geopolitical_risk_alert ON public.geopolitical_risk_intelligence(current_alert_level);
CREATE INDEX idx_supranational_protocol_status ON public.supranational_protocol_engine(status);
CREATE INDEX idx_supranational_protocol_type ON public.supranational_protocol_engine(protocol_type);
