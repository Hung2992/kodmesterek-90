
-- 1. Real-time Financial Event Intelligence Bus
CREATE TABLE public.financial_event_bus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  event_source TEXT NOT NULL,
  event_priority TEXT NOT NULL DEFAULT 'normal',
  payload JSONB NOT NULL DEFAULT '{}',
  correlation_id UUID,
  causation_id UUID,
  partition_key TEXT,
  sequence_number BIGINT GENERATED ALWAYS AS IDENTITY,
  schema_version TEXT NOT NULL DEFAULT '1.0',
  published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ,
  expired_at TIMESTAMPTZ,
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  dead_letter_reason TEXT,
  consumer_group TEXT,
  acknowledgment_status TEXT DEFAULT 'pending',
  processing_latency_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_event_bus_type ON public.financial_event_bus(event_type);
CREATE INDEX idx_event_bus_priority ON public.financial_event_bus(event_priority);
CREATE INDEX idx_event_bus_correlation ON public.financial_event_bus(correlation_id);
CREATE INDEX idx_event_bus_status ON public.financial_event_bus(acknowledgment_status);
CREATE INDEX idx_event_bus_published ON public.financial_event_bus(published_at DESC);

ALTER TABLE public.financial_event_bus ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access financial_event_bus" ON public.financial_event_bus FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Risk Signal Pipeline
CREATE TABLE public.risk_signal_pipeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  signal_type TEXT NOT NULL,
  signal_source TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  confidence NUMERIC(5,4) NOT NULL DEFAULT 0,
  signal_vector JSONB NOT NULL DEFAULT '{}',
  threshold_breached BOOLEAN DEFAULT false,
  threshold_config JSONB,
  correlation_signals UUID[],
  escalation_level INTEGER DEFAULT 0,
  escalation_chain JSONB,
  auto_action_triggered BOOLEAN DEFAULT false,
  auto_action_id UUID,
  suppressed BOOLEAN DEFAULT false,
  suppression_reason TEXT,
  ttl_seconds INTEGER DEFAULT 3600,
  acknowledged_by UUID,
  acknowledged_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_risk_signal_type ON public.risk_signal_pipeline(signal_type);
CREATE INDEX idx_risk_signal_severity ON public.risk_signal_pipeline(severity);
CREATE INDEX idx_risk_signal_created ON public.risk_signal_pipeline(created_at DESC);

ALTER TABLE public.risk_signal_pipeline ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access risk_signal_pipeline" ON public.risk_signal_pipeline FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 3. Compliance Policy Execution Engine
CREATE TABLE public.compliance_policy_engine (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_name TEXT NOT NULL,
  policy_type TEXT NOT NULL,
  policy_version TEXT NOT NULL DEFAULT '1.0',
  trigger_conditions JSONB NOT NULL DEFAULT '{}',
  action_definitions JSONB NOT NULL DEFAULT '{}',
  enforcement_mode TEXT NOT NULL DEFAULT 'advisory',
  jurisdiction TEXT[],
  regulatory_framework TEXT,
  priority INTEGER DEFAULT 100,
  is_active BOOLEAN DEFAULT true,
  last_triggered_at TIMESTAMPTZ,
  trigger_count INTEGER DEFAULT 0,
  false_positive_rate NUMERIC(5,4),
  effectiveness_score NUMERIC(5,4),
  review_interval_days INTEGER DEFAULT 90,
  next_review_at TIMESTAMPTZ,
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.compliance_policy_engine ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access compliance_policy_engine" ON public.compliance_policy_engine FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. Multi-Agent Economic Policy Simulation
CREATE TABLE public.economic_policy_agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_name TEXT NOT NULL,
  agent_type TEXT NOT NULL,
  agent_role TEXT NOT NULL,
  behavioral_model JSONB NOT NULL DEFAULT '{}',
  objective_function JSONB NOT NULL DEFAULT '{}',
  decision_constraints JSONB,
  learning_rate NUMERIC(8,6) DEFAULT 0.001,
  exploration_rate NUMERIC(5,4) DEFAULT 0.1,
  memory_capacity INTEGER DEFAULT 1000,
  interaction_history JSONB,
  performance_metrics JSONB,
  nash_equilibrium_contribution NUMERIC(5,4),
  pareto_optimality_score NUMERIC(5,4),
  coalition_memberships TEXT[],
  is_active BOOLEAN DEFAULT true,
  last_action_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.economic_policy_agents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access economic_policy_agents" ON public.economic_policy_agents FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Multi-Agent Simulation Sessions
CREATE TABLE public.economic_simulation_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_name TEXT NOT NULL,
  simulation_type TEXT NOT NULL,
  participating_agents UUID[] NOT NULL,
  macro_scenario JSONB NOT NULL DEFAULT '{}',
  geopolitical_factors JSONB,
  monetary_policy_params JSONB,
  fiscal_policy_params JSONB,
  market_conditions JSONB,
  interaction_rounds INTEGER DEFAULT 0,
  max_rounds INTEGER DEFAULT 1000,
  convergence_threshold NUMERIC(8,6) DEFAULT 0.0001,
  convergence_achieved BOOLEAN DEFAULT false,
  equilibrium_state JSONB,
  welfare_metrics JSONB,
  distributional_impact JSONB,
  policy_recommendations JSONB,
  sensitivity_analysis JSONB,
  monte_carlo_iterations INTEGER DEFAULT 10000,
  confidence_intervals JSONB,
  status TEXT DEFAULT 'pending',
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  execution_time_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.economic_simulation_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access economic_simulation_sessions" ON public.economic_simulation_sessions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 6. Sovereign Audit API Registry
CREATE TABLE public.sovereign_audit_api_registry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  api_name TEXT NOT NULL,
  api_version TEXT NOT NULL DEFAULT '1.0',
  endpoint_type TEXT NOT NULL,
  authentication_method TEXT NOT NULL DEFAULT 'jwt',
  authorization_scope TEXT[] NOT NULL DEFAULT '{}',
  rate_limit_per_minute INTEGER DEFAULT 60,
  data_classification TEXT NOT NULL DEFAULT 'confidential',
  regulatory_clearance TEXT[],
  jurisdiction_restrictions TEXT[],
  audit_log_retention_days INTEGER DEFAULT 2555,
  encryption_at_rest BOOLEAN DEFAULT true,
  encryption_in_transit BOOLEAN DEFAULT true,
  data_residency_region TEXT,
  compliance_certifications TEXT[],
  schema_definition JSONB NOT NULL DEFAULT '{}',
  response_format TEXT DEFAULT 'json',
  webhook_config JSONB,
  sla_uptime_pct NUMERIC(5,2) DEFAULT 99.99,
  last_health_check_at TIMESTAMPTZ,
  health_status TEXT DEFAULT 'healthy',
  is_active BOOLEAN DEFAULT true,
  deprecated_at TIMESTAMPTZ,
  sunset_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sovereign_audit_api_registry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access sovereign_audit_api_registry" ON public.sovereign_audit_api_registry FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 7. Sovereign Evidence Export Log
CREATE TABLE public.sovereign_evidence_export_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  export_type TEXT NOT NULL,
  requester_id UUID NOT NULL,
  requester_role TEXT,
  regulatory_authority TEXT,
  legal_basis TEXT,
  data_scope JSONB NOT NULL DEFAULT '{}',
  filters_applied JSONB,
  record_count INTEGER DEFAULT 0,
  export_format TEXT NOT NULL DEFAULT 'json',
  encryption_key_id TEXT,
  integrity_hash TEXT,
  merkle_proof JSONB,
  chain_of_custody JSONB,
  access_log JSONB,
  expiry_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  revocation_reason TEXT,
  download_count INTEGER DEFAULT 0,
  max_downloads INTEGER DEFAULT 1,
  storage_path TEXT,
  status TEXT DEFAULT 'pending',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sovereign_evidence_export_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access sovereign_evidence_export_log" ON public.sovereign_evidence_export_log FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
