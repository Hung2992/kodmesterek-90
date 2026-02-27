
-- 1. Financial Feature Store (Time Series Intelligence)
CREATE TABLE public.financial_feature_store (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  feature_name TEXT NOT NULL,
  feature_group TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  feature_value NUMERIC,
  feature_vector JSONB,
  computation_method TEXT NOT NULL DEFAULT 'batch',
  time_window TEXT,
  aggregation_type TEXT,
  data_freshness_ms INTEGER,
  schema_version TEXT DEFAULT '1.0',
  source_events UUID[],
  drift_score NUMERIC(5,4),
  drift_threshold NUMERIC(5,4) DEFAULT 0.1,
  last_drift_check_at TIMESTAMPTZ,
  ttl_seconds INTEGER DEFAULT 86400,
  is_active BOOLEAN DEFAULT true,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_feature_store_name ON public.financial_feature_store(feature_name);
CREATE INDEX idx_feature_store_entity ON public.financial_feature_store(entity_type, entity_id);
CREATE INDEX idx_feature_store_group ON public.financial_feature_store(feature_group);
CREATE INDEX idx_feature_store_computed ON public.financial_feature_store(computed_at DESC);

ALTER TABLE public.financial_feature_store ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access financial_feature_store" ON public.financial_feature_store FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Real-Time Risk Inference Engine
CREATE TABLE public.risk_inference_engine (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id TEXT NOT NULL,
  model_version TEXT NOT NULL,
  inference_type TEXT NOT NULL,
  input_features JSONB NOT NULL DEFAULT '{}',
  input_feature_hash TEXT,
  prediction JSONB NOT NULL DEFAULT '{}',
  confidence NUMERIC(5,4),
  latency_ms INTEGER,
  cache_hit BOOLEAN DEFAULT false,
  cache_key TEXT,
  cache_ttl_seconds INTEGER DEFAULT 300,
  explanation JSONB,
  explanation_method TEXT,
  fairness_check_passed BOOLEAN,
  fairness_metrics JSONB,
  drift_detected BOOLEAN DEFAULT false,
  drift_severity TEXT,
  fallback_used BOOLEAN DEFAULT false,
  fallback_model_id TEXT,
  triggered_actions UUID[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_risk_inference_model ON public.risk_inference_engine(model_id);
CREATE INDEX idx_risk_inference_type ON public.risk_inference_engine(inference_type);
CREATE INDEX idx_risk_inference_created ON public.risk_inference_engine(created_at DESC);

ALTER TABLE public.risk_inference_engine ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access risk_inference_engine" ON public.risk_inference_engine FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 3. Decision Outcome Causal Learning
CREATE TABLE public.decision_outcome_learning (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_id UUID NOT NULL,
  decision_type TEXT NOT NULL,
  decision_params JSONB NOT NULL DEFAULT '{}',
  predicted_outcome JSONB,
  actual_outcome JSONB,
  outcome_observed_at TIMESTAMPTZ,
  observation_delay_ms INTEGER,
  causal_graph JSONB,
  counterfactual_analysis JSONB,
  attribution_scores JSONB,
  prediction_error NUMERIC(8,6),
  regret NUMERIC(8,6),
  reward_signal NUMERIC(8,6),
  model_update_triggered BOOLEAN DEFAULT false,
  model_update_id TEXT,
  policy_update_recommended BOOLEAN DEFAULT false,
  policy_recommendation JSONB,
  feedback_loop_id TEXT,
  learning_rate_applied NUMERIC(8,6),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_decision_outcome_type ON public.decision_outcome_learning(decision_type);
CREATE INDEX idx_decision_outcome_created ON public.decision_outcome_learning(created_at DESC);

ALTER TABLE public.decision_outcome_learning ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access decision_outcome_learning" ON public.decision_outcome_learning FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. Macroeconomic Policy Intelligence Engine
CREATE TABLE public.macro_policy_intelligence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_domain TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  policy_instrument TEXT NOT NULL,
  current_value JSONB,
  historical_values JSONB,
  forecast_trajectory JSONB,
  impact_channels JSONB,
  transmission_mechanism JSONB,
  lag_structure JSONB,
  confidence_interval JSONB,
  cross_border_spillover JSONB,
  geopolitical_risk_factor NUMERIC(5,4),
  regime_change_probability NUMERIC(5,4),
  structural_break_detected BOOLEAN DEFAULT false,
  data_sources TEXT[],
  last_updated_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.macro_policy_intelligence ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access macro_policy_intelligence" ON public.macro_policy_intelligence FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Multi-Institution Settlement Protocol
CREATE TABLE public.settlement_protocol_network (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol_name TEXT NOT NULL,
  protocol_version TEXT NOT NULL DEFAULT '1.0',
  network_type TEXT NOT NULL,
  participating_institutions JSONB NOT NULL DEFAULT '[]',
  routing_algorithm TEXT NOT NULL DEFAULT 'shortest_path',
  routing_rules JSONB,
  netting_engine_config JSONB,
  settlement_windows JSONB,
  liquidity_pool_config JSONB,
  collateral_requirements JSONB,
  finality_mechanism TEXT NOT NULL DEFAULT 'immediate',
  dispute_resolution_rules JSONB,
  cross_border_compliance JSONB,
  fx_conversion_rules JSONB,
  throughput_capacity INTEGER DEFAULT 10000,
  current_throughput INTEGER DEFAULT 0,
  latency_sla_ms INTEGER DEFAULT 500,
  uptime_sla_pct NUMERIC(5,2) DEFAULT 99.99,
  last_health_check_at TIMESTAMPTZ,
  health_status TEXT DEFAULT 'healthy',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.settlement_protocol_network ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access settlement_protocol_network" ON public.settlement_protocol_network FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 6. Cross-Institution Settlement Transactions
CREATE TABLE public.cross_settlement_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol_id UUID NOT NULL REFERENCES public.settlement_protocol_network(id),
  transaction_type TEXT NOT NULL,
  sender_institution TEXT NOT NULL,
  receiver_institution TEXT NOT NULL,
  intermediary_institutions TEXT[],
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL,
  fx_rate NUMERIC(12,6),
  fx_converted_amount NUMERIC,
  settlement_currency TEXT,
  netting_group_id UUID,
  netting_offset NUMERIC,
  net_amount NUMERIC,
  routing_path JSONB,
  routing_cost NUMERIC,
  priority TEXT DEFAULT 'normal',
  collateral_locked NUMERIC,
  collateral_released_at TIMESTAMPTZ,
  finality_achieved BOOLEAN DEFAULT false,
  finality_proof JSONB,
  finality_timestamp TIMESTAMPTZ,
  compliance_checks JSONB,
  compliance_passed BOOLEAN DEFAULT false,
  execution_safety_contract_id UUID REFERENCES public.execution_safety_contracts(id),
  dispute_status TEXT,
  dispute_resolution JSONB,
  status TEXT DEFAULT 'pending',
  initiated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cross_settlement_protocol ON public.cross_settlement_transactions(protocol_id);
CREATE INDEX idx_cross_settlement_status ON public.cross_settlement_transactions(status);
CREATE INDEX idx_cross_settlement_sender ON public.cross_settlement_transactions(sender_institution);

ALTER TABLE public.cross_settlement_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access cross_settlement_transactions" ON public.cross_settlement_transactions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 7. Autonomous Financial Protocol Network State
CREATE TABLE public.financial_protocol_network_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  network_id UUID NOT NULL REFERENCES public.settlement_protocol_network(id),
  epoch_number BIGINT NOT NULL,
  state_hash TEXT NOT NULL,
  previous_state_hash TEXT,
  consensus_participants TEXT[],
  consensus_achieved BOOLEAN DEFAULT false,
  consensus_method TEXT DEFAULT 'weighted_vote',
  total_volume_processed NUMERIC DEFAULT 0,
  total_transactions INTEGER DEFAULT 0,
  active_channels INTEGER DEFAULT 0,
  liquidity_utilization_pct NUMERIC(5,2),
  network_health_score NUMERIC(5,4),
  anomaly_flags JSONB,
  governance_proposals JSONB,
  governance_votes JSONB,
  protocol_upgrades_pending JSONB,
  risk_metrics JSONB,
  performance_metrics JSONB,
  snapshot_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_protocol_state_network ON public.financial_protocol_network_state(network_id);
CREATE INDEX idx_protocol_state_epoch ON public.financial_protocol_network_state(epoch_number DESC);

ALTER TABLE public.financial_protocol_network_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access financial_protocol_network_state" ON public.financial_protocol_network_state FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
