
-- ============================================================
-- SOVEREIGN FINANCIAL OS KERNEL v4
-- AUTONOMOUS AGENT ECONOMY LAYER
-- ============================================================

-- 1. Autonomous Financial Agent Registry
CREATE TABLE public.autonomous_agent_registry (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_name TEXT NOT NULL,
  agent_type TEXT NOT NULL DEFAULT 'financial_executor',
  agent_class TEXT NOT NULL DEFAULT 'institutional',
  owner_type TEXT NOT NULL DEFAULT 'internal',
  owner_id TEXT,
  capability_manifest JSONB NOT NULL DEFAULT '{}',
  trust_score NUMERIC DEFAULT 0.5,
  trust_tier TEXT DEFAULT 'unverified',
  reputation_vector JSONB DEFAULT '{}',
  certification_level TEXT DEFAULT 'none',
  certified_at TIMESTAMPTZ,
  certified_by TEXT,
  execution_permissions JSONB DEFAULT '{}',
  max_autonomous_value NUMERIC DEFAULT 0,
  rate_limits JSONB DEFAULT '{"requests_per_minute": 60, "max_concurrent": 5}',
  sandboxed BOOLEAN DEFAULT true,
  sandbox_config JSONB DEFAULT '{}',
  api_endpoint TEXT,
  api_version TEXT DEFAULT 'v1',
  protocol_version TEXT DEFAULT '1.0.0',
  heartbeat_interval_ms INTEGER DEFAULT 30000,
  last_heartbeat_at TIMESTAMPTZ,
  health_status TEXT DEFAULT 'unknown',
  total_actions_executed BIGINT DEFAULT 0,
  total_value_processed NUMERIC DEFAULT 0,
  error_rate_30d NUMERIC DEFAULT 0,
  avg_latency_ms NUMERIC DEFAULT 0,
  compliance_status TEXT DEFAULT 'pending_review',
  regulatory_classification TEXT,
  jurisdiction_restrictions TEXT[] DEFAULT '{}',
  insurance_coverage JSONB,
  liability_cap NUMERIC,
  is_active BOOLEAN DEFAULT false,
  suspended_at TIMESTAMPTZ,
  suspension_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.autonomous_agent_registry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access autonomous_agent_registry" ON public.autonomous_agent_registry FOR ALL USING (true);

-- 2. Agent Marketplace & Discovery
CREATE TABLE public.agent_marketplace (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID REFERENCES public.autonomous_agent_registry(id),
  listing_type TEXT NOT NULL DEFAULT 'service',
  category TEXT NOT NULL,
  subcategory TEXT,
  title TEXT NOT NULL,
  description TEXT,
  pricing_model TEXT NOT NULL DEFAULT 'per_action',
  base_price NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  volume_discounts JSONB DEFAULT '[]',
  revenue_share_pct NUMERIC DEFAULT 0,
  sla_guarantees JSONB DEFAULT '{}',
  min_trust_score_required NUMERIC DEFAULT 0.7,
  supported_asset_classes TEXT[] DEFAULT '{}',
  supported_jurisdictions TEXT[] DEFAULT '{}',
  integration_complexity TEXT DEFAULT 'medium',
  avg_rating NUMERIC DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  total_subscribers INTEGER DEFAULT 0,
  total_invocations BIGINT DEFAULT 0,
  featured BOOLEAN DEFAULT false,
  verified BOOLEAN DEFAULT false,
  audit_report_url TEXT,
  demo_available BOOLEAN DEFAULT false,
  sandbox_endpoint TEXT,
  published_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.agent_marketplace ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access agent_marketplace" ON public.agent_marketplace FOR ALL USING (true);

-- 3. Agent Interaction Protocol
CREATE TABLE public.agent_interaction_protocol (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  interaction_type TEXT NOT NULL DEFAULT 'request_response',
  initiator_agent_id UUID REFERENCES public.autonomous_agent_registry(id),
  responder_agent_id UUID REFERENCES public.autonomous_agent_registry(id),
  protocol_version TEXT DEFAULT '1.0.0',
  message_schema JSONB NOT NULL DEFAULT '{}',
  request_payload JSONB NOT NULL DEFAULT '{}',
  response_payload JSONB,
  negotiation_rounds JSONB DEFAULT '[]',
  consensus_method TEXT,
  consensus_reached BOOLEAN,
  consensus_proof JSONB,
  economic_terms JSONB DEFAULT '{}',
  value_exchanged NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  settlement_status TEXT DEFAULT 'pending',
  settled_at TIMESTAMPTZ,
  settlement_proof_id UUID,
  trust_score_delta_initiator NUMERIC DEFAULT 0,
  trust_score_delta_responder NUMERIC DEFAULT 0,
  latency_ms INTEGER,
  error_code TEXT,
  error_details JSONB,
  governance_checkpoint_id UUID,
  compliance_validated BOOLEAN DEFAULT false,
  audit_hash TEXT,
  parent_interaction_id UUID REFERENCES public.agent_interaction_protocol(id),
  correlation_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

ALTER TABLE public.agent_interaction_protocol ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access agent_interaction_protocol" ON public.agent_interaction_protocol FOR ALL USING (true);

-- 4. Agent Economic Contract Engine
CREATE TABLE public.agent_economic_contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_type TEXT NOT NULL DEFAULT 'service_agreement',
  contract_version TEXT DEFAULT '1.0.0',
  party_a_agent_id UUID REFERENCES public.autonomous_agent_registry(id),
  party_b_agent_id UUID REFERENCES public.autonomous_agent_registry(id),
  terms JSONB NOT NULL DEFAULT '{}',
  pricing_terms JSONB NOT NULL DEFAULT '{}',
  sla_terms JSONB DEFAULT '{}',
  penalty_clauses JSONB DEFAULT '{}',
  dispute_resolution_method TEXT DEFAULT 'automated_arbitration',
  arbitration_agent_id UUID REFERENCES public.autonomous_agent_registry(id),
  escrow_amount NUMERIC DEFAULT 0,
  escrow_currency TEXT DEFAULT 'EUR',
  escrow_status TEXT DEFAULT 'none',
  escrow_release_conditions JSONB DEFAULT '{}',
  total_value_transacted NUMERIC DEFAULT 0,
  total_penalties_applied NUMERIC DEFAULT 0,
  breach_count INTEGER DEFAULT 0,
  last_breach_at TIMESTAMPTZ,
  performance_score NUMERIC DEFAULT 1.0,
  auto_renewal BOOLEAN DEFAULT false,
  renewal_terms JSONB,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  effective_until TIMESTAMPTZ,
  terminated_at TIMESTAMPTZ,
  termination_reason TEXT,
  termination_initiated_by TEXT,
  governance_approval_id UUID,
  legal_proof_chain_id UUID,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.agent_economic_contracts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access agent_economic_contracts" ON public.agent_economic_contracts FOR ALL USING (true);

-- 5. Agent Reputation & Trust Ledger
CREATE TABLE public.agent_reputation_ledger (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL REFERENCES public.autonomous_agent_registry(id),
  event_type TEXT NOT NULL,
  event_source TEXT NOT NULL,
  source_interaction_id UUID REFERENCES public.agent_interaction_protocol(id),
  source_contract_id UUID REFERENCES public.agent_economic_contracts(id),
  trust_score_before NUMERIC NOT NULL,
  trust_score_after NUMERIC NOT NULL,
  trust_delta NUMERIC NOT NULL,
  reputation_dimensions JSONB DEFAULT '{}',
  reliability_score NUMERIC,
  accuracy_score NUMERIC,
  latency_score NUMERIC,
  compliance_score NUMERIC,
  economic_efficiency_score NUMERIC,
  peer_review_scores JSONB DEFAULT '[]',
  decay_factor_applied NUMERIC DEFAULT 1.0,
  evidence JSONB DEFAULT '{}',
  dispute_id UUID,
  disputed BOOLEAN DEFAULT false,
  dispute_resolution JSONB,
  audit_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.agent_reputation_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access agent_reputation_ledger" ON public.agent_reputation_ledger FOR ALL USING (true);

-- 6. Agent Governance & Policy Enforcement
CREATE TABLE public.agent_governance_policies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  policy_name TEXT NOT NULL,
  policy_type TEXT NOT NULL DEFAULT 'operational_limit',
  policy_scope TEXT NOT NULL DEFAULT 'global',
  target_agent_types TEXT[] DEFAULT '{}',
  target_agent_classes TEXT[] DEFAULT '{}',
  target_jurisdictions TEXT[] DEFAULT '{}',
  rules JSONB NOT NULL DEFAULT '{}',
  enforcement_mode TEXT DEFAULT 'enforce',
  violation_action TEXT DEFAULT 'suspend',
  escalation_chain JSONB DEFAULT '[]',
  max_autonomous_decision_value NUMERIC,
  require_human_approval_above NUMERIC,
  require_multi_agent_consensus_above NUMERIC,
  consensus_quorum_pct NUMERIC DEFAULT 66.67,
  rate_limit_rules JSONB DEFAULT '{}',
  circuit_breaker_config JSONB DEFAULT '{}',
  compliance_framework TEXT,
  regulatory_reference TEXT,
  risk_weight NUMERIC DEFAULT 1.0,
  total_enforcements INTEGER DEFAULT 0,
  total_violations INTEGER DEFAULT 0,
  last_violation_at TIMESTAMPTZ,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  effective_from TIMESTAMPTZ DEFAULT now(),
  effective_until TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.agent_governance_policies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access agent_governance_policies" ON public.agent_governance_policies FOR ALL USING (true);

-- 7. Agent Orchestration & Swarm Coordination
CREATE TABLE public.agent_swarm_orchestration (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  swarm_name TEXT NOT NULL,
  swarm_type TEXT NOT NULL DEFAULT 'task_force',
  objective JSONB NOT NULL DEFAULT '{}',
  coordinator_agent_id UUID REFERENCES public.autonomous_agent_registry(id),
  member_agent_ids UUID[] DEFAULT '{}',
  member_roles JSONB DEFAULT '{}',
  coordination_protocol TEXT DEFAULT 'consensus',
  communication_topology TEXT DEFAULT 'mesh',
  task_decomposition JSONB DEFAULT '{}',
  task_assignments JSONB DEFAULT '{}',
  progress_state JSONB DEFAULT '{}',
  consensus_state JSONB DEFAULT '{}',
  conflict_resolution_log JSONB DEFAULT '[]',
  total_value_managed NUMERIC DEFAULT 0,
  collective_trust_score NUMERIC DEFAULT 0.5,
  pareto_efficiency NUMERIC,
  nash_equilibrium_state JSONB,
  emergent_behaviors_detected JSONB DEFAULT '[]',
  anomaly_flags JSONB DEFAULT '[]',
  governance_policy_ids UUID[] DEFAULT '{}',
  human_oversight_required BOOLEAN DEFAULT true,
  human_override_count INTEGER DEFAULT 0,
  max_autonomy_duration_ms BIGINT DEFAULT 300000,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  status TEXT DEFAULT 'forming',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.agent_swarm_orchestration ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access agent_swarm_orchestration" ON public.agent_swarm_orchestration FOR ALL USING (true);

-- 8. Agent Economic Settlement & Value Flow
CREATE TABLE public.agent_economic_settlement (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  settlement_type TEXT NOT NULL DEFAULT 'bilateral',
  epoch_id TEXT,
  payer_agent_id UUID REFERENCES public.autonomous_agent_registry(id),
  payee_agent_id UUID REFERENCES public.autonomous_agent_registry(id),
  contract_id UUID REFERENCES public.agent_economic_contracts(id),
  interaction_id UUID REFERENCES public.agent_interaction_protocol(id),
  gross_amount NUMERIC NOT NULL DEFAULT 0,
  fees NUMERIC DEFAULT 0,
  penalties NUMERIC DEFAULT 0,
  net_amount NUMERIC NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  netting_group_id TEXT,
  netting_applied BOOLEAN DEFAULT false,
  netting_savings NUMERIC DEFAULT 0,
  settlement_method TEXT DEFAULT 'internal_ledger',
  settlement_proof JSONB DEFAULT '{}',
  state_ledger_checkpoint_id UUID,
  legal_proof_id UUID,
  reconciliation_status TEXT DEFAULT 'pending',
  reconciled_at TIMESTAMPTZ,
  reconciliation_discrepancy NUMERIC DEFAULT 0,
  dispute_id UUID,
  disputed BOOLEAN DEFAULT false,
  finality_status TEXT DEFAULT 'provisional',
  finality_achieved_at TIMESTAMPTZ,
  audit_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  settled_at TIMESTAMPTZ
);

ALTER TABLE public.agent_economic_settlement ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access agent_economic_settlement" ON public.agent_economic_settlement FOR ALL USING (true);

-- Indexes for performance
CREATE INDEX idx_agent_registry_type ON public.autonomous_agent_registry(agent_type, agent_class);
CREATE INDEX idx_agent_registry_trust ON public.autonomous_agent_registry(trust_score DESC);
CREATE INDEX idx_agent_registry_health ON public.autonomous_agent_registry(health_status, is_active);
CREATE INDEX idx_agent_marketplace_category ON public.agent_marketplace(category, subcategory);
CREATE INDEX idx_agent_marketplace_rating ON public.agent_marketplace(avg_rating DESC, verified);
CREATE INDEX idx_agent_interaction_initiator ON public.agent_interaction_protocol(initiator_agent_id, created_at DESC);
CREATE INDEX idx_agent_interaction_responder ON public.agent_interaction_protocol(responder_agent_id, created_at DESC);
CREATE INDEX idx_agent_interaction_correlation ON public.agent_interaction_protocol(correlation_id);
CREATE INDEX idx_agent_contracts_parties ON public.agent_economic_contracts(party_a_agent_id, party_b_agent_id);
CREATE INDEX idx_agent_contracts_status ON public.agent_economic_contracts(status, effective_from);
CREATE INDEX idx_agent_reputation_agent ON public.agent_reputation_ledger(agent_id, created_at DESC);
CREATE INDEX idx_agent_governance_scope ON public.agent_governance_policies(policy_scope, is_active);
CREATE INDEX idx_agent_swarm_status ON public.agent_swarm_orchestration(status, created_at DESC);
CREATE INDEX idx_agent_settlement_epoch ON public.agent_economic_settlement(epoch_id, finality_status);
CREATE INDEX idx_agent_settlement_payer ON public.agent_economic_settlement(payer_agent_id, created_at DESC);
CREATE INDEX idx_agent_settlement_payee ON public.agent_economic_settlement(payee_agent_id, created_at DESC);
