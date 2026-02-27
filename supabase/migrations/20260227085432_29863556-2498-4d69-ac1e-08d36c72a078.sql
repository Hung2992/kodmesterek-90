
-- 1. Legal Enforcement Gateway
CREATE TABLE public.legal_enforcement_gateway (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enforcement_type TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  regulatory_framework TEXT,
  legal_basis TEXT,
  enforcement_target_type TEXT NOT NULL,
  enforcement_target_id UUID,
  validation_rules JSONB NOT NULL DEFAULT '{}',
  validation_result JSONB,
  validation_passed BOOLEAN DEFAULT false,
  validated_at TIMESTAMPTZ,
  appeal_available BOOLEAN DEFAULT true,
  appeal_deadline TIMESTAMPTZ,
  appeal_filed_at TIMESTAMPTZ,
  appeal_result TEXT,
  penalty_assessment JSONB,
  remediation_plan JSONB,
  remediation_deadline TIMESTAMPTZ,
  remediation_completed_at TIMESTAMPTZ,
  regulatory_notification_sent BOOLEAN DEFAULT false,
  regulatory_notification_at TIMESTAMPTZ,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.legal_enforcement_gateway ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access legal_enforcement_gateway" ON public.legal_enforcement_gateway FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Streaming Risk Graph Nodes
CREATE TABLE public.risk_graph_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  node_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  entity_name TEXT,
  node_attributes JSONB NOT NULL DEFAULT '{}',
  risk_score NUMERIC(5,4) DEFAULT 0,
  systemic_importance NUMERIC(5,4) DEFAULT 0,
  centrality_score NUMERIC(8,6),
  betweenness_centrality NUMERIC(8,6),
  clustering_coefficient NUMERIC(8,6),
  pagerank_score NUMERIC(8,6),
  community_id TEXT,
  stress_vulnerability NUMERIC(5,4),
  contagion_susceptibility NUMERIC(5,4),
  recovery_capacity NUMERIC(5,4),
  last_stress_test_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_risk_graph_node_type ON public.risk_graph_nodes(node_type);
CREATE INDEX idx_risk_graph_entity ON public.risk_graph_nodes(entity_id);
CREATE INDEX idx_risk_graph_community ON public.risk_graph_nodes(community_id);

ALTER TABLE public.risk_graph_nodes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access risk_graph_nodes" ON public.risk_graph_nodes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 3. Risk Graph Edges
CREATE TABLE public.risk_graph_edges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_node_id UUID NOT NULL REFERENCES public.risk_graph_nodes(id),
  target_node_id UUID NOT NULL REFERENCES public.risk_graph_nodes(id),
  edge_type TEXT NOT NULL,
  weight NUMERIC(10,6) DEFAULT 1.0,
  contagion_probability NUMERIC(5,4) DEFAULT 0,
  propagation_delay_ms INTEGER DEFAULT 0,
  capacity NUMERIC DEFAULT 0,
  flow NUMERIC DEFAULT 0,
  directional BOOLEAN DEFAULT true,
  temporal_stability NUMERIC(5,4),
  last_flow_at TIMESTAMPTZ,
  stress_amplification_factor NUMERIC(5,4) DEFAULT 1.0,
  correlation_coefficient NUMERIC(5,4),
  metadata JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_risk_graph_edge_source ON public.risk_graph_edges(source_node_id);
CREATE INDEX idx_risk_graph_edge_target ON public.risk_graph_edges(target_node_id);
CREATE INDEX idx_risk_graph_edge_type ON public.risk_graph_edges(edge_type);

ALTER TABLE public.risk_graph_edges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access risk_graph_edges" ON public.risk_graph_edges FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. Risk Graph Stress Propagation Simulations
CREATE TABLE public.risk_graph_stress_simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  simulation_name TEXT NOT NULL,
  shock_origin_node_id UUID REFERENCES public.risk_graph_nodes(id),
  shock_type TEXT NOT NULL,
  shock_magnitude NUMERIC NOT NULL,
  propagation_model TEXT NOT NULL DEFAULT 'cascade',
  propagation_steps JSONB,
  total_propagation_rounds INTEGER DEFAULT 0,
  max_propagation_rounds INTEGER DEFAULT 100,
  damping_factor NUMERIC(5,4) DEFAULT 0.85,
  affected_nodes_count INTEGER DEFAULT 0,
  total_damage_estimate NUMERIC,
  cascade_depth INTEGER DEFAULT 0,
  critical_path JSONB,
  firewall_nodes TEXT[],
  circuit_breakers_triggered INTEGER DEFAULT 0,
  recovery_trajectory JSONB,
  monte_carlo_iterations INTEGER DEFAULT 5000,
  confidence_interval_95 JSONB,
  tail_risk_estimate NUMERIC,
  status TEXT DEFAULT 'pending',
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  execution_time_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.risk_graph_stress_simulations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access risk_graph_stress_simulations" ON public.risk_graph_stress_simulations FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Autonomous Treasury Optimization Agents
CREATE TABLE public.treasury_optimization_agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_name TEXT NOT NULL,
  agent_type TEXT NOT NULL,
  optimization_objective TEXT NOT NULL,
  strategy_model JSONB NOT NULL DEFAULT '{}',
  risk_appetite NUMERIC(5,4) DEFAULT 0.5,
  max_position_size NUMERIC,
  max_drawdown_pct NUMERIC(5,4) DEFAULT 0.05,
  rebalancing_frequency TEXT DEFAULT 'daily',
  rebalancing_rules JSONB,
  current_allocation JSONB,
  target_allocation JSONB,
  performance_history JSONB,
  sharpe_ratio NUMERIC(8,4),
  sortino_ratio NUMERIC(8,4),
  max_drawdown_actual NUMERIC(8,4),
  total_return_pct NUMERIC(8,4),
  volatility_pct NUMERIC(8,4),
  var_95 NUMERIC,
  cvar_95 NUMERIC,
  tracking_error NUMERIC(8,4),
  information_ratio NUMERIC(8,4),
  currency_hedging_policy JSONB,
  liquidity_reserve_pct NUMERIC(5,4) DEFAULT 0.1,
  stress_test_results JSONB,
  compliance_constraints JSONB,
  execution_safety_contract_id UUID REFERENCES public.execution_safety_contracts(id),
  is_active BOOLEAN DEFAULT true,
  last_rebalance_at TIMESTAMPTZ,
  next_rebalance_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.treasury_optimization_agents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access treasury_optimization_agents" ON public.treasury_optimization_agents FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 6. Treasury Agent Action History
CREATE TABLE public.treasury_agent_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES public.treasury_optimization_agents(id),
  action_type TEXT NOT NULL,
  action_params JSONB NOT NULL DEFAULT '{}',
  pre_action_state JSONB,
  post_action_state JSONB,
  expected_impact JSONB,
  actual_impact JSONB,
  risk_assessment JSONB,
  execution_safety_contract_id UUID REFERENCES public.execution_safety_contracts(id),
  execution_token TEXT,
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  executed_at TIMESTAMPTZ,
  execution_latency_ms INTEGER,
  slippage_pct NUMERIC(8,6),
  transaction_cost NUMERIC,
  reward_signal NUMERIC(8,6),
  regret NUMERIC(8,6),
  model_version TEXT,
  status TEXT DEFAULT 'proposed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_treasury_action_agent ON public.treasury_agent_actions(agent_id);
CREATE INDEX idx_treasury_action_status ON public.treasury_agent_actions(status);

ALTER TABLE public.treasury_agent_actions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access treasury_agent_actions" ON public.treasury_agent_actions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 7. Enhance execution_safety_contracts with missing fields
ALTER TABLE public.execution_safety_contracts
  ADD COLUMN IF NOT EXISTS risk_validation_result JSONB,
  ADD COLUMN IF NOT EXISTS risk_validation_passed BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS risk_validated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS compliance_validation_result JSONB,
  ADD COLUMN IF NOT EXISTS compliance_validation_passed BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS compliance_validated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS legal_validation_result JSONB,
  ADD COLUMN IF NOT EXISTS legal_validation_passed BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS legal_validated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS human_override_required BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS human_override_by UUID,
  ADD COLUMN IF NOT EXISTS human_override_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS human_override_reason TEXT,
  ADD COLUMN IF NOT EXISTS execution_token TEXT,
  ADD COLUMN IF NOT EXISTS execution_token_issued_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS execution_token_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS execution_token_consumed BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS execution_token_consumed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS execution_result JSONB,
  ADD COLUMN IF NOT EXISTS audit_proof_hash TEXT,
  ADD COLUMN IF NOT EXISTS audit_proof_chain JSONB,
  ADD COLUMN IF NOT EXISTS rollback_available BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS rollback_executed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS rollback_reason TEXT;
