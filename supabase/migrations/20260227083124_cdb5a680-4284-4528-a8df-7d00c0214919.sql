
-- Compliance Autonomous Decision Engine
CREATE TABLE IF NOT EXISTS public.compliance_autonomous_decision_engine (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_type TEXT,
  risk_score NUMERIC(5,4),
  confidence NUMERIC(5,4),
  required_human_approval BOOLEAN DEFAULT true,
  required_regulatory_notification BOOLEAN DEFAULT false,
  execution_recommendation JSONB,
  decision_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.compliance_autonomous_decision_engine ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage autonomous decisions" ON public.compliance_autonomous_decision_engine FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Regulatory Negotiation Sessions
CREATE TABLE IF NOT EXISTS public.regulatory_negotiation_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regulator TEXT,
  negotiation_topic TEXT,
  ai_strategy JSONB,
  compliance_tradeoffs JSONB,
  outcome_score NUMERIC(5,4),
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.regulatory_negotiation_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage negotiation sessions" ON public.regulatory_negotiation_sessions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Partner Revenue Risk Forecast
CREATE TABLE IF NOT EXISTS public.partner_revenue_risk_forecast (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES public.strategic_partners(id) ON DELETE CASCADE,
  projected_revenue NUMERIC,
  failure_probability NUMERIC(5,4),
  scenario_model TEXT,
  projection_period TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.partner_revenue_risk_forecast ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage revenue forecast" ON public.partner_revenue_risk_forecast FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Legal AI Reasoning Memory
CREATE TABLE IF NOT EXISTS public.legal_reasoning_memory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_id UUID,
  reasoning_graph JSONB,
  regulatory_mapping JSONB,
  audit_confidence NUMERIC(5,4),
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.legal_reasoning_memory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage reasoning memory" ON public.legal_reasoning_memory FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Ecosystem Dependency Graph (Financial Network Effects)
CREATE TABLE IF NOT EXISTS public.ecosystem_dependency_graph (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  node_entity TEXT NOT NULL,
  dependency_edges JSONB DEFAULT '[]',
  contagion_risk_score NUMERIC(5,4),
  systemic_importance_score NUMERIC(5,4),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.ecosystem_dependency_graph ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage dependency graph" ON public.ecosystem_dependency_graph FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
