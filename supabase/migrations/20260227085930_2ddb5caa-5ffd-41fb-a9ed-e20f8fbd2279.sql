
-- 1. Financial Control Runtime Plane (OS Kernel)
CREATE TABLE public.financial_runtime_control_plane (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  runtime_session_id UUID NOT NULL DEFAULT gen_random_uuid(),
  pipeline_stage TEXT NOT NULL,
  stage_sequence INTEGER NOT NULL,
  input_event_id UUID,
  input_payload JSONB NOT NULL DEFAULT '{}',
  risk_policy_result JSONB,
  risk_policy_passed BOOLEAN,
  governance_validation_result JSONB,
  governance_validation_passed BOOLEAN,
  execution_authorized BOOLEAN DEFAULT false,
  execution_token_id UUID,
  audit_proof_id UUID,
  latency_ms INTEGER,
  error_code TEXT,
  error_details JSONB,
  retry_attempt INTEGER DEFAULT 0,
  circuit_breaker_state TEXT DEFAULT 'closed',
  fallback_activated BOOLEAN DEFAULT false,
  fallback_action JSONB,
  pipeline_status TEXT DEFAULT 'in_progress',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_runtime_session ON public.financial_runtime_control_plane(runtime_session_id);
CREATE INDEX idx_runtime_stage ON public.financial_runtime_control_plane(pipeline_stage);
CREATE INDEX idx_runtime_status ON public.financial_runtime_control_plane(pipeline_status);

ALTER TABLE public.financial_runtime_control_plane ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access financial_runtime_control_plane" ON public.financial_runtime_control_plane FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Runtime Policy Enforcement Rules
CREATE TABLE public.runtime_policy_enforcement (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_name TEXT NOT NULL,
  rule_type TEXT NOT NULL,
  enforcement_stage TEXT NOT NULL,
  condition_expression JSONB NOT NULL DEFAULT '{}',
  action_on_match TEXT NOT NULL DEFAULT 'block',
  action_params JSONB,
  priority INTEGER DEFAULT 100,
  jurisdiction TEXT[],
  regulatory_reference TEXT,
  cooldown_seconds INTEGER DEFAULT 0,
  last_triggered_at TIMESTAMPTZ,
  trigger_count INTEGER DEFAULT 0,
  false_positive_count INTEGER DEFAULT 0,
  effectiveness_score NUMERIC(5,4),
  requires_human_review BOOLEAN DEFAULT false,
  auto_expire_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_by UUID,
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.runtime_policy_enforcement ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access runtime_policy_enforcement" ON public.runtime_policy_enforcement FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 3. Protocol Validator Governance
CREATE TABLE public.protocol_validator_governance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  validator_id TEXT NOT NULL UNIQUE,
  validator_name TEXT NOT NULL,
  institution_id TEXT,
  validator_type TEXT NOT NULL DEFAULT 'full',
  stake_amount NUMERIC DEFAULT 0,
  stake_currency TEXT DEFAULT 'EUR',
  voting_power NUMERIC(8,6) DEFAULT 1.0,
  uptime_pct NUMERIC(5,2) DEFAULT 100.0,
  blocks_validated INTEGER DEFAULT 0,
  blocks_missed INTEGER DEFAULT 0,
  slashing_events INTEGER DEFAULT 0,
  slashing_amount NUMERIC DEFAULT 0,
  reputation_score NUMERIC(5,4) DEFAULT 1.0,
  delegation_config JSONB,
  commission_rate NUMERIC(5,4) DEFAULT 0.05,
  min_self_delegation NUMERIC DEFAULT 0,
  governance_proposals_created INTEGER DEFAULT 0,
  governance_votes_cast INTEGER DEFAULT 0,
  last_active_at TIMESTAMPTZ,
  jailed_at TIMESTAMPTZ,
  jail_reason TEXT,
  unjail_eligible_at TIMESTAMPTZ,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_validator_status ON public.protocol_validator_governance(status);
CREATE INDEX idx_validator_reputation ON public.protocol_validator_governance(reputation_score DESC);

ALTER TABLE public.protocol_validator_governance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access protocol_validator_governance" ON public.protocol_validator_governance FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. Liquidity Topology Intelligence
CREATE TABLE public.liquidity_topology_intelligence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topology_snapshot_id UUID NOT NULL DEFAULT gen_random_uuid(),
  node_id TEXT NOT NULL,
  node_type TEXT NOT NULL,
  available_liquidity NUMERIC DEFAULT 0,
  reserved_liquidity NUMERIC DEFAULT 0,
  total_capacity NUMERIC DEFAULT 0,
  utilization_pct NUMERIC(5,2) DEFAULT 0,
  inflow_velocity NUMERIC DEFAULT 0,
  outflow_velocity NUMERIC DEFAULT 0,
  net_flow NUMERIC DEFAULT 0,
  connected_nodes TEXT[],
  channel_capacities JSONB,
  rebalancing_opportunity JSONB,
  stress_liquidity_ratio NUMERIC(5,4),
  counterparty_concentration JSONB,
  currency_exposure JSONB,
  maturity_mismatch JSONB,
  funding_cost NUMERIC(8,6),
  optimal_allocation JSONB,
  ml_predicted_demand JSONB,
  prediction_confidence NUMERIC(5,4),
  snapshot_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_liquidity_topo_node ON public.liquidity_topology_intelligence(node_id);
CREATE INDEX idx_liquidity_topo_snapshot ON public.liquidity_topology_intelligence(topology_snapshot_id);
CREATE INDEX idx_liquidity_topo_time ON public.liquidity_topology_intelligence(snapshot_at DESC);

ALTER TABLE public.liquidity_topology_intelligence ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access liquidity_topology_intelligence" ON public.liquidity_topology_intelligence FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Protocol Finality Proof Cryptography
CREATE TABLE public.protocol_finality_proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL,
  protocol_id UUID REFERENCES public.settlement_protocol_network(id),
  proof_type TEXT NOT NULL DEFAULT 'deterministic',
  proof_data JSONB NOT NULL DEFAULT '{}',
  proof_hash TEXT NOT NULL,
  previous_proof_hash TEXT,
  merkle_root TEXT,
  merkle_path JSONB,
  witness_signatures JSONB,
  required_witnesses INTEGER DEFAULT 1,
  collected_witnesses INTEGER DEFAULT 0,
  quorum_achieved BOOLEAN DEFAULT false,
  finality_depth INTEGER DEFAULT 1,
  confirmation_latency_ms INTEGER,
  cryptographic_scheme TEXT DEFAULT 'ed25519',
  key_version TEXT,
  non_repudiation_evidence JSONB,
  legal_validity_jurisdiction TEXT[],
  archival_status TEXT DEFAULT 'active',
  archival_storage_path TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_finality_proof_tx ON public.protocol_finality_proofs(transaction_id);
CREATE INDEX idx_finality_proof_protocol ON public.protocol_finality_proofs(protocol_id);
CREATE INDEX idx_finality_proof_hash ON public.protocol_finality_proofs(proof_hash);

ALTER TABLE public.protocol_finality_proofs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access protocol_finality_proofs" ON public.protocol_finality_proofs FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 6. Enterprise Bank Product Catalog (Revenue Layer)
CREATE TABLE public.bank_product_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name TEXT NOT NULL,
  product_type TEXT NOT NULL,
  product_tier TEXT NOT NULL DEFAULT 'standard',
  description TEXT,
  target_segment TEXT NOT NULL,
  pricing_model TEXT NOT NULL DEFAULT 'subscription',
  base_price NUMERIC,
  currency TEXT DEFAULT 'EUR',
  billing_frequency TEXT DEFAULT 'monthly',
  volume_tiers JSONB,
  included_features TEXT[],
  api_endpoints_included TEXT[],
  rate_limits JSONB,
  sla_config JSONB,
  compliance_certifications TEXT[],
  deployment_options TEXT[] DEFAULT ARRAY['cloud'],
  data_residency_options TEXT[],
  onboarding_requirements JSONB,
  contract_min_months INTEGER DEFAULT 12,
  trial_days INTEGER DEFAULT 30,
  is_active BOOLEAN DEFAULT true,
  launched_at TIMESTAMPTZ,
  sunset_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.bank_product_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access bank_product_catalog" ON public.bank_product_catalog FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 7. Enterprise Licensing Agreements
CREATE TABLE public.enterprise_licensing_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  licensee_name TEXT NOT NULL,
  licensee_type TEXT NOT NULL,
  licensee_jurisdiction TEXT NOT NULL,
  product_ids UUID[] NOT NULL,
  license_type TEXT NOT NULL DEFAULT 'subscription',
  license_scope TEXT NOT NULL DEFAULT 'single_entity',
  territory TEXT[] DEFAULT ARRAY['global'],
  exclusivity BOOLEAN DEFAULT false,
  annual_license_fee NUMERIC,
  currency TEXT DEFAULT 'EUR',
  revenue_share_pct NUMERIC(5,4),
  minimum_commitment NUMERIC,
  payment_terms_days INTEGER DEFAULT 30,
  contract_start DATE NOT NULL,
  contract_end DATE,
  auto_renewal BOOLEAN DEFAULT true,
  renewal_notice_days INTEGER DEFAULT 90,
  termination_notice_days INTEGER DEFAULT 180,
  ip_ownership_terms JSONB,
  data_processing_agreement JSONB,
  audit_rights JSONB,
  compliance_obligations JSONB,
  sla_guarantees JSONB,
  breach_remedies JSONB,
  governing_law TEXT DEFAULT 'EU',
  dispute_resolution TEXT DEFAULT 'arbitration',
  status TEXT DEFAULT 'draft',
  signed_at TIMESTAMPTZ,
  signed_by UUID,
  countersigned_at TIMESTAMPTZ,
  countersigned_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.enterprise_licensing_agreements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access enterprise_licensing_agreements" ON public.enterprise_licensing_agreements FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
