
-- ============================================================
-- SOVEREIGN FINANCIAL OS KERNEL v6
-- AUTONOMOUS CAPITAL INTELLIGENCE LAYER
-- ============================================================

-- 1. Treasury Optimization Engine
CREATE TABLE public.treasury_optimization_engine (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  optimization_name TEXT NOT NULL,
  optimization_type TEXT NOT NULL DEFAULT 'liquidity_allocation',
  objective_function TEXT NOT NULL DEFAULT 'maximize_yield',
  constraints JSONB NOT NULL DEFAULT '{}',
  input_portfolios JSONB DEFAULT '[]',
  input_market_conditions JSONB DEFAULT '{}',
  input_risk_parameters JSONB DEFAULT '{}',
  current_allocation JSONB DEFAULT '{}',
  proposed_allocation JSONB DEFAULT '{}',
  allocation_delta JSONB DEFAULT '{}',
  expected_yield_bps NUMERIC DEFAULT 0,
  expected_risk_reduction_pct NUMERIC DEFAULT 0,
  sharpe_ratio NUMERIC,
  sortino_ratio NUMERIC,
  max_drawdown_pct NUMERIC,
  var_95 NUMERIC,
  cvar_95 NUMERIC,
  liquidity_coverage_ratio NUMERIC,
  net_stable_funding_ratio NUMERIC,
  stress_test_results JSONB DEFAULT '{}',
  monte_carlo_iterations INTEGER DEFAULT 10000,
  confidence_level NUMERIC DEFAULT 0.95,
  optimization_solver TEXT DEFAULT 'convex',
  solver_convergence BOOLEAN DEFAULT false,
  solver_iterations INTEGER DEFAULT 0,
  solver_time_ms INTEGER DEFAULT 0,
  rebalance_frequency TEXT DEFAULT 'daily',
  last_rebalance_at TIMESTAMPTZ,
  next_rebalance_at TIMESTAMPTZ,
  auto_execute BOOLEAN DEFAULT false,
  requires_approval_above NUMERIC,
  approval_status TEXT DEFAULT 'pending',
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  execution_status TEXT DEFAULT 'draft',
  executed_at TIMESTAMPTZ,
  execution_proof_id UUID,
  governance_policy_id UUID,
  agent_id UUID,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.treasury_optimization_engine ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access treasury_optimization_engine" ON public.treasury_optimization_engine FOR ALL USING (true);

-- 2. Cross-Institution Liquidity Routing
CREATE TABLE public.liquidity_routing_engine (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  route_name TEXT NOT NULL,
  route_type TEXT NOT NULL DEFAULT 'optimal_path',
  source_institution TEXT NOT NULL,
  source_account_type TEXT,
  source_currency TEXT NOT NULL DEFAULT 'EUR',
  destination_institution TEXT NOT NULL,
  destination_account_type TEXT,
  destination_currency TEXT NOT NULL DEFAULT 'EUR',
  amount NUMERIC NOT NULL DEFAULT 0,
  routing_algorithm TEXT DEFAULT 'dijkstra_cost',
  routing_graph JSONB DEFAULT '{}',
  candidate_paths JSONB DEFAULT '[]',
  selected_path JSONB DEFAULT '{}',
  path_cost_bps NUMERIC DEFAULT 0,
  path_latency_hours NUMERIC DEFAULT 0,
  path_risk_score NUMERIC DEFAULT 0,
  fx_conversions JSONB DEFAULT '[]',
  intermediary_institutions JSONB DEFAULT '[]',
  nostro_vostro_impacts JSONB DEFAULT '{}',
  settlement_method TEXT DEFAULT 'rtgs',
  settlement_window TEXT DEFAULT 'T+0',
  cut_off_compliance BOOLEAN DEFAULT true,
  liquidity_pool_utilization JSONB DEFAULT '{}',
  intraday_liquidity_impact NUMERIC DEFAULT 0,
  collateral_requirements JSONB DEFAULT '{}',
  regulatory_constraints JSONB DEFAULT '{}',
  sanctions_cleared BOOLEAN DEFAULT false,
  aml_cleared BOOLEAN DEFAULT false,
  execution_priority TEXT DEFAULT 'normal',
  sla_deadline TIMESTAMPTZ,
  actual_completion TIMESTAMPTZ,
  sla_met BOOLEAN,
  total_cost NUMERIC DEFAULT 0,
  cost_savings_vs_default NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'planning',
  failure_reason TEXT,
  retry_count INTEGER DEFAULT 0,
  correlation_id TEXT,
  audit_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.liquidity_routing_engine ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access liquidity_routing_engine" ON public.liquidity_routing_engine FOR ALL USING (true);

-- 3. Capital Efficiency Modeling
CREATE TABLE public.capital_efficiency_models (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  model_name TEXT NOT NULL,
  model_type TEXT NOT NULL DEFAULT 'capital_allocation',
  model_version TEXT DEFAULT '1.0.0',
  asset_universe JSONB NOT NULL DEFAULT '[]',
  liability_structure JSONB DEFAULT '{}',
  capital_base NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  risk_weighted_assets NUMERIC DEFAULT 0,
  tier1_capital_ratio NUMERIC,
  total_capital_ratio NUMERIC,
  leverage_ratio NUMERIC,
  economic_capital NUMERIC,
  regulatory_capital NUMERIC,
  capital_buffer NUMERIC DEFAULT 0,
  buffer_type TEXT DEFAULT 'conservation',
  return_on_equity NUMERIC,
  return_on_risk_weighted_assets NUMERIC,
  cost_of_capital NUMERIC,
  economic_value_added NUMERIC,
  raroc NUMERIC,
  capital_allocation_matrix JSONB DEFAULT '{}',
  business_line_allocations JSONB DEFAULT '[]',
  scenario_analysis JSONB DEFAULT '{}',
  reverse_stress_tests JSONB DEFAULT '[]',
  concentration_risk JSONB DEFAULT '{}',
  correlation_matrix JSONB DEFAULT '{}',
  tail_dependencies JSONB DEFAULT '{}',
  procyclicality_adjustment NUMERIC DEFAULT 0,
  countercyclical_buffer NUMERIC DEFAULT 0,
  systemic_risk_buffer NUMERIC DEFAULT 0,
  forecast_horizon_months INTEGER DEFAULT 12,
  forecast_scenarios JSONB DEFAULT '{}',
  model_validation_status TEXT DEFAULT 'pending',
  validated_by TEXT,
  validated_at TIMESTAMPTZ,
  backtesting_results JSONB DEFAULT '{}',
  backtesting_pass BOOLEAN,
  regulatory_approval_status TEXT DEFAULT 'not_submitted',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.capital_efficiency_models ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access capital_efficiency_models" ON public.capital_efficiency_models FOR ALL USING (true);

-- 4. Agent Investment Coordination
CREATE TABLE public.agent_investment_coordination (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  coordination_name TEXT NOT NULL,
  coordination_type TEXT NOT NULL DEFAULT 'portfolio_rebalance',
  lead_agent_id UUID,
  participating_agents JSONB DEFAULT '[]',
  investment_thesis JSONB NOT NULL DEFAULT '{}',
  target_allocation JSONB DEFAULT '{}',
  current_positions JSONB DEFAULT '{}',
  proposed_trades JSONB DEFAULT '[]',
  consensus_method TEXT DEFAULT 'weighted_vote',
  consensus_weights JSONB DEFAULT '{}',
  consensus_threshold NUMERIC DEFAULT 0.67,
  voting_results JSONB DEFAULT '{}',
  consensus_reached BOOLEAN DEFAULT false,
  dissenting_agents JSONB DEFAULT '[]',
  dissent_reasons JSONB DEFAULT '[]',
  risk_budget JSONB DEFAULT '{}',
  risk_utilization_pct NUMERIC DEFAULT 0,
  expected_return NUMERIC DEFAULT 0,
  expected_volatility NUMERIC DEFAULT 0,
  information_ratio NUMERIC,
  tracking_error NUMERIC,
  max_position_size NUMERIC,
  max_sector_concentration NUMERIC,
  esg_constraints JSONB DEFAULT '{}',
  regulatory_limits JSONB DEFAULT '{}',
  execution_strategy TEXT DEFAULT 'twap',
  execution_window JSONB DEFAULT '{}',
  market_impact_estimate_bps NUMERIC DEFAULT 0,
  slippage_tolerance_bps NUMERIC DEFAULT 10,
  total_notional NUMERIC DEFAULT 0,
  total_commission NUMERIC DEFAULT 0,
  performance_attribution JSONB DEFAULT '{}',
  benchmark_id TEXT,
  benchmark_return NUMERIC,
  alpha_generated NUMERIC,
  governance_approval_id UUID,
  human_override BOOLEAN DEFAULT false,
  override_reason TEXT,
  status TEXT DEFAULT 'proposal',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.agent_investment_coordination ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access agent_investment_coordination" ON public.agent_investment_coordination FOR ALL USING (true);

-- 5. Real-time Capital Flow Monitor
CREATE TABLE public.capital_flow_monitor (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  flow_type TEXT NOT NULL DEFAULT 'inflow',
  flow_category TEXT NOT NULL DEFAULT 'operational',
  source_entity TEXT NOT NULL,
  source_entity_type TEXT DEFAULT 'internal',
  destination_entity TEXT NOT NULL,
  destination_entity_type TEXT DEFAULT 'internal',
  amount NUMERIC NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  amount_eur_equivalent NUMERIC,
  fx_rate_used NUMERIC,
  flow_timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  value_date DATE,
  settlement_date DATE,
  flow_velocity_score NUMERIC DEFAULT 0,
  concentration_impact NUMERIC DEFAULT 0,
  liquidity_impact NUMERIC DEFAULT 0,
  counterparty_risk_impact NUMERIC DEFAULT 0,
  systemic_risk_contribution NUMERIC DEFAULT 0,
  anomaly_score NUMERIC DEFAULT 0,
  anomaly_detected BOOLEAN DEFAULT false,
  anomaly_type TEXT,
  anomaly_details JSONB,
  pattern_cluster_id TEXT,
  seasonal_adjustment NUMERIC DEFAULT 1.0,
  trend_component NUMERIC DEFAULT 0,
  cyclical_component NUMERIC DEFAULT 0,
  regulatory_reporting_required BOOLEAN DEFAULT false,
  reported_to TEXT[] DEFAULT '{}',
  threshold_breaches JSONB DEFAULT '[]',
  triggered_alerts TEXT[] DEFAULT '{}',
  related_corridor_id UUID,
  related_settlement_id UUID,
  related_agent_id UUID,
  audit_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.capital_flow_monitor ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access capital_flow_monitor" ON public.capital_flow_monitor FOR ALL USING (true);

-- 6. Economic Equilibrium Engine
CREATE TABLE public.economic_equilibrium_engine (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  equilibrium_name TEXT NOT NULL,
  equilibrium_type TEXT NOT NULL DEFAULT 'general',
  model_framework TEXT DEFAULT 'dsge',
  model_version TEXT DEFAULT '1.0.0',
  state_variables JSONB NOT NULL DEFAULT '{}',
  control_variables JSONB DEFAULT '{}',
  exogenous_shocks JSONB DEFAULT '{}',
  steady_state JSONB DEFAULT '{}',
  current_deviation_from_steady JSONB DEFAULT '{}',
  transition_dynamics JSONB DEFAULT '{}',
  impulse_responses JSONB DEFAULT '{}',
  welfare_function JSONB DEFAULT '{}',
  welfare_score NUMERIC DEFAULT 0,
  pareto_frontier JSONB DEFAULT '[]',
  nash_equilibria JSONB DEFAULT '[]',
  dominant_strategies JSONB DEFAULT '[]',
  market_clearing_conditions JSONB DEFAULT '{}',
  price_discovery_mechanism TEXT DEFAULT 'auction',
  supply_demand_curves JSONB DEFAULT '{}',
  elasticities JSONB DEFAULT '{}',
  multiplier_effects JSONB DEFAULT '{}',
  crowding_effects JSONB DEFAULT '{}',
  spillover_channels JSONB DEFAULT '[]',
  feedback_loops JSONB DEFAULT '[]',
  stability_eigenvalues JSONB DEFAULT '[]',
  is_stable BOOLEAN,
  saddle_path_exists BOOLEAN,
  convergence_speed NUMERIC,
  forecast_accuracy_rmse NUMERIC,
  calibration_data JSONB DEFAULT '{}',
  estimation_method TEXT DEFAULT 'bayesian',
  posterior_distributions JSONB DEFAULT '{}',
  model_comparison_score NUMERIC,
  policy_counterfactuals JSONB DEFAULT '[]',
  optimal_policy_rules JSONB DEFAULT '{}',
  simulation_count INTEGER DEFAULT 0,
  last_simulation_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.economic_equilibrium_engine ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access economic_equilibrium_engine" ON public.economic_equilibrium_engine FOR ALL USING (true);

-- Indexes
CREATE INDEX idx_treasury_opt_type ON public.treasury_optimization_engine(optimization_type, execution_status);
CREATE INDEX idx_treasury_opt_active ON public.treasury_optimization_engine(is_active, next_rebalance_at);
CREATE INDEX idx_liquidity_route_status ON public.liquidity_routing_engine(status, execution_priority);
CREATE INDEX idx_liquidity_route_institutions ON public.liquidity_routing_engine(source_institution, destination_institution);
CREATE INDEX idx_liquidity_route_correlation ON public.liquidity_routing_engine(correlation_id);
CREATE INDEX idx_capital_efficiency_type ON public.capital_efficiency_models(model_type, is_active);
CREATE INDEX idx_capital_efficiency_validation ON public.capital_efficiency_models(model_validation_status);
CREATE INDEX idx_agent_invest_status ON public.agent_investment_coordination(status, coordination_type);
CREATE INDEX idx_agent_invest_consensus ON public.agent_investment_coordination(consensus_reached, status);
CREATE INDEX idx_capital_flow_timestamp ON public.capital_flow_monitor(flow_timestamp DESC, flow_type);
CREATE INDEX idx_capital_flow_anomaly ON public.capital_flow_monitor(anomaly_detected, anomaly_score DESC);
CREATE INDEX idx_capital_flow_entities ON public.capital_flow_monitor(source_entity, destination_entity);
CREATE INDEX idx_equilibrium_type ON public.economic_equilibrium_engine(equilibrium_type, is_active);
CREATE INDEX idx_equilibrium_stability ON public.economic_equilibrium_engine(is_stable, model_framework);
