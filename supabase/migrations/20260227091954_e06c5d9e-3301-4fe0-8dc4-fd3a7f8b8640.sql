
-- ============================================================
-- SOVEREIGN FINANCIAL OS KERNEL v5
-- REAL ECONOMY INTERFACE LAYER
-- ============================================================

-- 1. Real-time Market Data Sovereignty
CREATE TABLE public.market_data_sovereignty (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  feed_name TEXT NOT NULL,
  feed_type TEXT NOT NULL DEFAULT 'price',
  data_provider TEXT NOT NULL,
  provider_tier TEXT DEFAULT 'standard',
  asset_class TEXT NOT NULL,
  instrument_id TEXT,
  instrument_symbol TEXT,
  data_frequency TEXT DEFAULT 'real_time',
  latest_value JSONB DEFAULT '{}',
  latest_timestamp TIMESTAMPTZ,
  data_quality_score NUMERIC DEFAULT 1.0,
  staleness_threshold_ms INTEGER DEFAULT 5000,
  is_stale BOOLEAN DEFAULT false,
  sovereignty_mode TEXT DEFAULT 'cached',
  local_storage_policy TEXT DEFAULT 'rolling_30d',
  data_residency_region TEXT DEFAULT 'EU',
  encryption_at_rest BOOLEAN DEFAULT true,
  access_tier TEXT DEFAULT 'internal',
  licensing_terms JSONB DEFAULT '{}',
  redistribution_allowed BOOLEAN DEFAULT false,
  audit_trail_enabled BOOLEAN DEFAULT true,
  total_data_points_ingested BIGINT DEFAULT 0,
  avg_latency_ms NUMERIC DEFAULT 0,
  error_rate_24h NUMERIC DEFAULT 0,
  last_error_at TIMESTAMPTZ,
  last_error_details JSONB,
  circuit_breaker_status TEXT DEFAULT 'closed',
  failover_provider TEXT,
  failover_activated_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.market_data_sovereignty ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access market_data_sovereignty" ON public.market_data_sovereignty FOR ALL USING (true);

-- 2. Banking System Integration Adapters
CREATE TABLE public.banking_integration_adapters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  adapter_name TEXT NOT NULL,
  adapter_type TEXT NOT NULL DEFAULT 'payment_rail',
  banking_protocol TEXT NOT NULL,
  protocol_version TEXT DEFAULT '1.0',
  target_institution TEXT,
  institution_type TEXT DEFAULT 'commercial_bank',
  country_code TEXT,
  region TEXT DEFAULT 'EU',
  connection_mode TEXT DEFAULT 'api',
  api_endpoint TEXT,
  api_auth_method TEXT DEFAULT 'oauth2',
  api_credentials_vault_ref TEXT,
  message_format TEXT DEFAULT 'ISO20022',
  supported_message_types TEXT[] DEFAULT '{}',
  supported_currencies TEXT[] DEFAULT '{"EUR"}',
  supported_operations TEXT[] DEFAULT '{}',
  rate_limits JSONB DEFAULT '{}',
  sla_config JSONB DEFAULT '{}',
  retry_policy JSONB DEFAULT '{"max_retries": 3, "backoff_ms": 1000}',
  circuit_breaker_config JSONB DEFAULT '{}',
  health_check_endpoint TEXT,
  health_status TEXT DEFAULT 'unknown',
  last_health_check_at TIMESTAMPTZ,
  uptime_30d_pct NUMERIC DEFAULT 0,
  total_messages_sent BIGINT DEFAULT 0,
  total_messages_received BIGINT DEFAULT 0,
  total_value_processed NUMERIC DEFAULT 0,
  avg_processing_time_ms NUMERIC DEFAULT 0,
  error_rate_30d NUMERIC DEFAULT 0,
  compliance_certifications TEXT[] DEFAULT '{}',
  pci_dss_scope BOOLEAN DEFAULT false,
  data_residency_compliant BOOLEAN DEFAULT true,
  sandbox_available BOOLEAN DEFAULT true,
  sandbox_endpoint TEXT,
  is_active BOOLEAN DEFAULT false,
  activated_at TIMESTAMPTZ,
  deactivated_at TIMESTAMPTZ,
  deactivation_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.banking_integration_adapters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access banking_integration_adapters" ON public.banking_integration_adapters FOR ALL USING (true);

-- 3. Regulatory Network Gateways
CREATE TABLE public.regulatory_network_gateways (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  gateway_name TEXT NOT NULL,
  gateway_type TEXT NOT NULL DEFAULT 'reporting',
  regulatory_body TEXT NOT NULL,
  regulatory_body_country TEXT,
  regulatory_framework TEXT NOT NULL,
  framework_version TEXT,
  reporting_frequency TEXT DEFAULT 'quarterly',
  reporting_format TEXT DEFAULT 'XBRL',
  submission_method TEXT DEFAULT 'api',
  submission_endpoint TEXT,
  auth_method TEXT DEFAULT 'certificate',
  credential_vault_ref TEXT,
  supported_report_types TEXT[] DEFAULT '{}',
  mandatory_fields JSONB DEFAULT '{}',
  validation_rules JSONB DEFAULT '{}',
  pre_submission_checks JSONB DEFAULT '{}',
  auto_submit BOOLEAN DEFAULT false,
  human_review_required BOOLEAN DEFAULT true,
  reviewer_roles TEXT[] DEFAULT '{"compliance_officer"}',
  last_submission_at TIMESTAMPTZ,
  last_submission_status TEXT,
  last_submission_reference TEXT,
  total_submissions BIGINT DEFAULT 0,
  rejection_count INTEGER DEFAULT 0,
  avg_processing_time_hours NUMERIC DEFAULT 0,
  next_deadline TIMESTAMPTZ,
  deadline_alert_days INTEGER DEFAULT 14,
  escalation_chain JSONB DEFAULT '[]',
  regulatory_feedback JSONB DEFAULT '[]',
  remediation_tracking JSONB DEFAULT '{}',
  sandbox_mode BOOLEAN DEFAULT true,
  sandbox_endpoint TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.regulatory_network_gateways ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access regulatory_network_gateways" ON public.regulatory_network_gateways FOR ALL USING (true);

-- 4. Cross-Border Settlement Corridors
CREATE TABLE public.cross_border_corridors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  corridor_name TEXT NOT NULL,
  corridor_type TEXT NOT NULL DEFAULT 'bilateral',
  source_country TEXT NOT NULL,
  source_currency TEXT NOT NULL,
  destination_country TEXT NOT NULL,
  destination_currency TEXT NOT NULL,
  settlement_rail TEXT NOT NULL DEFAULT 'swift',
  intermediary_banks JSONB DEFAULT '[]',
  correspondent_bank_id TEXT,
  fx_rate_source TEXT DEFAULT 'ecb',
  fx_rate_markup_bps NUMERIC DEFAULT 0,
  current_fx_rate NUMERIC,
  fx_rate_updated_at TIMESTAMPTZ,
  settlement_time_sla_hours NUMERIC DEFAULT 24,
  avg_settlement_time_hours NUMERIC,
  cut_off_times JSONB DEFAULT '{}',
  value_date_rules JSONB DEFAULT '{}',
  min_amount NUMERIC DEFAULT 0,
  max_amount NUMERIC,
  daily_volume_limit NUMERIC,
  current_daily_volume NUMERIC DEFAULT 0,
  fee_structure JSONB DEFAULT '{}',
  compliance_requirements JSONB DEFAULT '{}',
  sanctions_screening_required BOOLEAN DEFAULT true,
  aml_check_required BOOLEAN DEFAULT true,
  documentation_required TEXT[] DEFAULT '{}',
  total_transactions BIGINT DEFAULT 0,
  total_volume NUMERIC DEFAULT 0,
  success_rate NUMERIC DEFAULT 0,
  avg_cost_pct NUMERIC DEFAULT 0,
  risk_score NUMERIC DEFAULT 0.5,
  is_active BOOLEAN DEFAULT true,
  suspended_at TIMESTAMPTZ,
  suspension_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.cross_border_corridors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access cross_border_corridors" ON public.cross_border_corridors FOR ALL USING (true);

-- 5. Economic Event Stream Processor
CREATE TABLE public.economic_event_stream (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type TEXT NOT NULL,
  event_category TEXT NOT NULL DEFAULT 'macro',
  event_source TEXT NOT NULL,
  source_authority TEXT,
  event_timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  ingestion_timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  ingestion_latency_ms INTEGER,
  event_data JSONB NOT NULL DEFAULT '{}',
  affected_currencies TEXT[] DEFAULT '{}',
  affected_markets TEXT[] DEFAULT '{}',
  affected_jurisdictions TEXT[] DEFAULT '{}',
  severity TEXT DEFAULT 'info',
  impact_assessment JSONB DEFAULT '{}',
  market_impact_score NUMERIC DEFAULT 0,
  policy_relevance_score NUMERIC DEFAULT 0,
  systemic_risk_delta NUMERIC DEFAULT 0,
  triggered_alerts TEXT[] DEFAULT '{}',
  triggered_circuit_breakers TEXT[] DEFAULT '{}',
  triggered_agent_actions TEXT[] DEFAULT '{}',
  processed_by_models TEXT[] DEFAULT '{}',
  model_predictions JSONB DEFAULT '{}',
  human_annotation JSONB,
  annotated_by TEXT,
  annotated_at TIMESTAMPTZ,
  correlation_id TEXT,
  causation_chain JSONB DEFAULT '[]',
  superseded_by UUID,
  is_retracted BOOLEAN DEFAULT false,
  retraction_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.economic_event_stream ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access economic_event_stream" ON public.economic_event_stream FOR ALL USING (true);

-- 6. Institutional Onboarding Pipeline
CREATE TABLE public.institutional_onboarding (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  institution_name TEXT NOT NULL,
  institution_type TEXT NOT NULL DEFAULT 'bank',
  institution_lei TEXT,
  institution_swift_bic TEXT,
  country TEXT NOT NULL,
  regulatory_status TEXT DEFAULT 'pending_verification',
  license_types TEXT[] DEFAULT '{}',
  license_verification_status TEXT DEFAULT 'pending',
  license_verified_at TIMESTAMPTZ,
  kyb_status TEXT DEFAULT 'not_started',
  kyb_provider TEXT,
  kyb_reference TEXT,
  kyb_completed_at TIMESTAMPTZ,
  aml_screening_status TEXT DEFAULT 'not_started',
  sanctions_screening_status TEXT DEFAULT 'not_started',
  pep_screening_status TEXT DEFAULT 'not_started',
  due_diligence_tier TEXT DEFAULT 'standard',
  risk_assessment JSONB DEFAULT '{}',
  risk_score NUMERIC DEFAULT 0.5,
  required_documents JSONB DEFAULT '[]',
  submitted_documents JSONB DEFAULT '[]',
  document_verification_status TEXT DEFAULT 'pending',
  technical_integration_status TEXT DEFAULT 'not_started',
  api_credentials_issued BOOLEAN DEFAULT false,
  sandbox_access_granted BOOLEAN DEFAULT false,
  production_access_granted BOOLEAN DEFAULT false,
  assigned_relationship_manager TEXT,
  assigned_compliance_officer TEXT,
  onboarding_stage TEXT DEFAULT 'application',
  stage_history JSONB DEFAULT '[]',
  estimated_go_live DATE,
  actual_go_live DATE,
  contracted_products TEXT[] DEFAULT '{}',
  contracted_volume_tier TEXT,
  pricing_agreement_id TEXT,
  sla_agreement_id TEXT,
  notes JSONB DEFAULT '[]',
  status TEXT DEFAULT 'application_received',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.institutional_onboarding ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin access institutional_onboarding" ON public.institutional_onboarding FOR ALL USING (true);

-- Indexes
CREATE INDEX idx_market_data_feed ON public.market_data_sovereignty(feed_type, asset_class, is_active);
CREATE INDEX idx_market_data_instrument ON public.market_data_sovereignty(instrument_symbol, data_provider);
CREATE INDEX idx_market_data_staleness ON public.market_data_sovereignty(is_stale, latest_timestamp);
CREATE INDEX idx_banking_adapter_protocol ON public.banking_integration_adapters(banking_protocol, is_active);
CREATE INDEX idx_banking_adapter_institution ON public.banking_integration_adapters(target_institution, institution_type);
CREATE INDEX idx_regulatory_gateway_body ON public.regulatory_network_gateways(regulatory_body, regulatory_framework);
CREATE INDEX idx_regulatory_gateway_deadline ON public.regulatory_network_gateways(next_deadline, is_active);
CREATE INDEX idx_corridor_route ON public.cross_border_corridors(source_country, destination_country, is_active);
CREATE INDEX idx_corridor_currencies ON public.cross_border_corridors(source_currency, destination_currency);
CREATE INDEX idx_economic_event_type ON public.economic_event_stream(event_type, event_category, event_timestamp DESC);
CREATE INDEX idx_economic_event_severity ON public.economic_event_stream(severity, market_impact_score DESC);
CREATE INDEX idx_economic_event_correlation ON public.economic_event_stream(correlation_id);
CREATE INDEX idx_institutional_onboarding_status ON public.institutional_onboarding(status, onboarding_stage);
CREATE INDEX idx_institutional_onboarding_type ON public.institutional_onboarding(institution_type, country);
