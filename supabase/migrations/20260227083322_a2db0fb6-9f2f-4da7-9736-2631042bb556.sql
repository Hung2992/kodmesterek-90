
-- Regulatory AI Memory Ledger
CREATE TABLE IF NOT EXISTS public.regulatory_ai_memory_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regulatory_entity TEXT,
  decision_context JSONB,
  legal_constraints JSONB,
  ai_strategy JSONB,
  outcome_effectiveness NUMERIC(5,4),
  audit_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.regulatory_ai_memory_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage ai memory ledger" ON public.regulatory_ai_memory_ledger FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Contagion Early Warning Network
CREATE TABLE IF NOT EXISTS public.contagion_early_warning_network (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_entity TEXT NOT NULL,
  contagion_probability NUMERIC(5,4),
  propagation_velocity NUMERIC,
  stress_signal_vector JSONB,
  alert_level TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.contagion_early_warning_network ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage contagion network" ON public.contagion_early_warning_network FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Regulatory Audit Proof Chain (Merkle)
CREATE TABLE IF NOT EXISTS public.regulatory_audit_proof_chain (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,
  entity_id UUID,
  merkle_root TEXT,
  previous_merkle_root TEXT,
  proof_payload JSONB,
  signed_by UUID,
  signature_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.regulatory_audit_proof_chain ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage audit proof chain" ON public.regulatory_audit_proof_chain FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Economic Shock Simulation Engine
CREATE TABLE IF NOT EXISTS public.economic_shock_simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shock_type TEXT NOT NULL,
  scenario_params JSONB NOT NULL DEFAULT '{}',
  affected_entities JSONB DEFAULT '[]',
  impact_assessment JSONB,
  recovery_timeline JSONB,
  simulation_confidence NUMERIC(5,4),
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.economic_shock_simulations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage shock simulations" ON public.economic_shock_simulations FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Enrich existing tables with lineage + rollback for decision engine
ALTER TABLE public.compliance_autonomous_decision_engine
  ADD COLUMN IF NOT EXISTS decision_lineage JSONB DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS rollback_proof JSONB,
  ADD COLUMN IF NOT EXISTS model_version TEXT;

-- Enrich revenue forecast with macro sensitivity
ALTER TABLE public.partner_revenue_risk_forecast
  ADD COLUMN IF NOT EXISTS cashflow_volatility NUMERIC(5,4),
  ADD COLUMN IF NOT EXISTS macro_shock_sensitivity NUMERIC(5,4),
  ADD COLUMN IF NOT EXISTS payment_delay_distribution JSONB;
