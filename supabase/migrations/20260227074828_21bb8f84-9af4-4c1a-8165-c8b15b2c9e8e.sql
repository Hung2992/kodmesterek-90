
-- ============================================================
-- PHASE 2: AI RISK INTELLIGENCE LAYER (fixed - skip existing risk_events)
-- ============================================================

-- 1. Risk Predictions
CREATE TABLE IF NOT EXISTS public.risk_predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  prediction_type TEXT NOT NULL,
  subject_type TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  confidence NUMERIC(5,4) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  risk_score NUMERIC(5,2) NOT NULL,
  severity TEXT NOT NULL DEFAULT 'low' CHECK (severity IN ('low','medium','high','critical','systemic')),
  prediction_horizon_minutes INTEGER NOT NULL DEFAULT 60,
  model_id TEXT NOT NULL,
  model_version TEXT NOT NULL,
  feature_vector JSONB,
  explanation JSONB,
  realized_outcome TEXT,
  realized_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  prediction_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.risk_predictions ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_risk_predictions_type ON public.risk_predictions(prediction_type, severity);
CREATE INDEX IF NOT EXISTS idx_risk_predictions_subject ON public.risk_predictions(subject_type, subject_id);
CREATE INDEX IF NOT EXISTS idx_risk_predictions_expires ON public.risk_predictions(expires_at);

-- 2. Extend existing risk_events with AI correlation columns (safe ADD IF NOT EXISTS pattern)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='risk_events' AND column_name='correlated_prediction_id') THEN
    ALTER TABLE public.risk_events ADD COLUMN correlated_prediction_id UUID REFERENCES public.risk_predictions(id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='risk_events' AND column_name='auto_action_taken') THEN
    ALTER TABLE public.risk_events ADD COLUMN auto_action_taken TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='risk_events' AND column_name='auto_action_details') THEN
    ALTER TABLE public.risk_events ADD COLUMN auto_action_details JSONB;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='risk_events' AND column_name='event_hash') THEN
    ALTER TABLE public.risk_events ADD COLUMN event_hash TEXT;
  END IF;
END $$;

-- 3. Behavioral Profiles
CREATE TABLE IF NOT EXISTS public.behavioral_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_id TEXT NOT NULL,
  profile_type TEXT NOT NULL DEFAULT 'settlement',
  avg_settlement_velocity NUMERIC(12,4),
  settlement_time_distribution JSONB,
  preferred_corridors TEXT[],
  avg_transaction_size NUMERIC(18,4),
  size_variance NUMERIC(18,4),
  voting_consistency_score NUMERIC(5,4),
  avg_vote_latency_ms INTEGER,
  dissent_frequency NUMERIC(5,4),
  liquidity_utilization_ratio NUMERIC(5,4),
  peak_usage_hours INTEGER[],
  drawdown_frequency INTEGER,
  baseline_vector JSONB,
  deviation_thresholds JSONB,
  last_anomaly_at TIMESTAMPTZ,
  anomaly_count_30d INTEGER DEFAULT 0,
  feature_embedding JSONB,
  cluster_id TEXT,
  cluster_distance NUMERIC(10,6),
  data_points_count INTEGER DEFAULT 0,
  confidence_level NUMERIC(5,4) DEFAULT 0,
  profile_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(participant_id, profile_type)
);
ALTER TABLE public.behavioral_profiles ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_behavioral_profiles_participant ON public.behavioral_profiles(participant_id);
CREATE INDEX IF NOT EXISTS idx_behavioral_profiles_cluster ON public.behavioral_profiles(cluster_id);

-- 4. Systemic Risk Snapshots
CREATE TABLE IF NOT EXISTS public.systemic_risk_snapshots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  snapshot_type TEXT NOT NULL DEFAULT 'periodic',
  network_risk_score NUMERIC(5,2) NOT NULL,
  network_health_index NUMERIC(5,4) NOT NULL,
  total_gross_exposure NUMERIC(20,4),
  total_net_exposure NUMERIC(20,4),
  concentration_index NUMERIC(5,4),
  max_contagion_depth INTEGER,
  contagion_probability NUMERIC(5,4),
  vulnerable_participants INTEGER,
  systemic_participants TEXT[],
  total_available_liquidity NUMERIC(20,4),
  guarantee_fund_coverage_ratio NUMERIC(5,4),
  corridor_congestion_avg NUMERIC(5,4),
  stressed_corridors TEXT[],
  pending_settlement_volume NUMERIC(20,4),
  avg_settlement_latency_ms INTEGER,
  failed_settlement_rate NUMERIC(5,4),
  stress_scenario TEXT,
  stress_loss_estimate NUMERIC(20,4),
  stress_cascade_depth INTEGER,
  exposure_graph_snapshot JSONB,
  risk_distribution JSONB,
  snapshot_hash TEXT,
  previous_snapshot_id UUID REFERENCES public.systemic_risk_snapshots(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.systemic_risk_snapshots ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_systemic_snapshots_type ON public.systemic_risk_snapshots(snapshot_type, created_at DESC);

-- 5. AI Control Actions
CREATE TABLE IF NOT EXISTS public.ai_control_actions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  action_type TEXT NOT NULL,
  trigger_source TEXT NOT NULL,
  trigger_id UUID,
  target_type TEXT NOT NULL,
  target_id TEXT,
  parameter_name TEXT NOT NULL,
  old_value JSONB,
  new_value JSONB,
  reasoning JSONB NOT NULL,
  confidence NUMERIC(5,4) NOT NULL,
  risk_reduction_estimate NUMERIC(5,4),
  requires_approval BOOLEAN DEFAULT false,
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  rejected_by UUID,
  rejected_at TIMESTAMPTZ,
  rejection_reason TEXT,
  executed_at TIMESTAMPTZ,
  reverted_at TIMESTAMPTZ,
  revert_reason TEXT,
  action_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_control_actions ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_ai_control_actions_type ON public.ai_control_actions(action_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_control_actions_target ON public.ai_control_actions(target_type, target_id);

-- 6. Probabilistic Finality
CREATE TABLE IF NOT EXISTS public.finality_confidence (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  epoch_id UUID NOT NULL,
  confidence_at_proposal NUMERIC(5,4),
  confidence_at_quorum NUMERIC(5,4),
  confidence_at_finality NUMERIC(5,4),
  final_confidence NUMERIC(5,4) NOT NULL,
  validator_reliability_score NUMERIC(5,4),
  network_stability_score NUMERIC(5,4),
  liquidity_sufficiency_score NUMERIC(5,4),
  counterparty_risk_score NUMERIC(5,4),
  confidence_model TEXT NOT NULL DEFAULT 'bayesian_v1',
  model_inputs JSONB,
  challenge_window_seconds INTEGER DEFAULT 300,
  challenge_count INTEGER DEFAULT 0,
  finality_degraded BOOLEAN DEFAULT false,
  degradation_reason TEXT,
  confidence_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.finality_confidence ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_finality_confidence_epoch ON public.finality_confidence(epoch_id);

-- 7. Liquidity Market State
CREATE TABLE IF NOT EXISTS public.liquidity_market_state (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  corridor_id UUID,
  currency_pair TEXT NOT NULL,
  current_spread_bps NUMERIC(8,2),
  optimal_spread_bps NUMERIC(8,2),
  volume_24h NUMERIC(20,4),
  depth_available NUMERIC(20,4),
  ai_recommended_fee NUMERIC(8,4),
  ai_confidence NUMERIC(5,4),
  optimization_model TEXT,
  optimization_inputs JSONB,
  revenue_24h NUMERIC(20,4),
  settlement_success_rate NUMERIC(5,4),
  avg_execution_time_ms INTEGER,
  market_status TEXT DEFAULT 'active' CHECK (market_status IN ('active','stressed','suspended','closed')),
  state_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.liquidity_market_state ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_liquidity_market_pair ON public.liquidity_market_state(currency_pair);

-- 8. Protocol Governance AI
CREATE TABLE IF NOT EXISTS public.protocol_governance_decisions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  decision_type TEXT NOT NULL,
  proposed_by TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  ai_reasoning JSONB,
  impact_analysis JSONB,
  risk_assessment JSONB,
  required_approval_type TEXT DEFAULT 'simple_majority',
  votes_for INTEGER DEFAULT 0,
  votes_against INTEGER DEFAULT 0,
  votes_abstain INTEGER DEFAULT 0,
  voting_deadline TIMESTAMPTZ,
  status TEXT DEFAULT 'proposed' CHECK (status IN ('proposed','voting','approved','rejected','executed','reverted')),
  executed_at TIMESTAMPTZ,
  execution_proof JSONB,
  decision_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.protocol_governance_decisions ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_governance_decisions_status ON public.protocol_governance_decisions(status, created_at DESC);

-- ============================================================
-- RPCs
-- ============================================================
CREATE OR REPLACE FUNCTION public.record_risk_prediction(
  p_prediction_type TEXT, p_subject_type TEXT, p_subject_id TEXT,
  p_confidence NUMERIC, p_risk_score NUMERIC, p_severity TEXT,
  p_model_id TEXT, p_model_version TEXT,
  p_horizon_minutes INTEGER DEFAULT 60,
  p_feature_vector JSONB DEFAULT NULL, p_explanation JSONB DEFAULT NULL
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id UUID; v_hash TEXT;
BEGIN
  v_id := gen_random_uuid();
  v_hash := encode(sha256((v_id || p_prediction_type || p_subject_id || p_risk_score::TEXT || now()::TEXT)::bytea), 'hex');
  INSERT INTO risk_predictions (id, prediction_type, subject_type, subject_id, confidence, risk_score, severity, prediction_horizon_minutes, model_id, model_version, feature_vector, explanation, prediction_hash, expires_at)
  VALUES (v_id, p_prediction_type, p_subject_type, p_subject_id, p_confidence, p_risk_score, p_severity, p_horizon_minutes, p_model_id, p_model_version, p_feature_vector, p_explanation, v_hash, now() + (p_horizon_minutes || ' minutes')::INTERVAL);
  RETURN v_id;
END; $$;

CREATE OR REPLACE FUNCTION public.execute_ai_control_action(
  p_action_type TEXT, p_trigger_source TEXT, p_trigger_id UUID,
  p_target_type TEXT, p_target_id TEXT, p_parameter_name TEXT,
  p_old_value JSONB, p_new_value JSONB, p_reasoning JSONB,
  p_confidence NUMERIC, p_requires_approval BOOLEAN DEFAULT false
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id UUID; v_hash TEXT;
BEGIN
  v_id := gen_random_uuid();
  v_hash := encode(sha256((v_id || p_action_type || p_target_id || p_parameter_name || p_new_value::TEXT || now()::TEXT)::bytea), 'hex');
  INSERT INTO ai_control_actions (id, action_type, trigger_source, trigger_id, target_type, target_id, parameter_name, old_value, new_value, reasoning, confidence, requires_approval, action_hash, executed_at)
  VALUES (v_id, p_action_type, p_trigger_source, p_trigger_id, p_target_type, p_target_id, p_parameter_name, p_old_value, p_new_value, p_reasoning, p_confidence, p_requires_approval, v_hash, CASE WHEN NOT p_requires_approval THEN now() ELSE NULL END);
  RETURN v_id;
END; $$;

CREATE OR REPLACE FUNCTION public.capture_systemic_risk_snapshot(
  p_snapshot_type TEXT, p_network_risk_score NUMERIC, p_network_health_index NUMERIC,
  p_total_gross_exposure NUMERIC DEFAULT NULL, p_total_net_exposure NUMERIC DEFAULT NULL,
  p_concentration_index NUMERIC DEFAULT NULL, p_max_contagion_depth INTEGER DEFAULT NULL,
  p_contagion_probability NUMERIC DEFAULT NULL, p_guarantee_fund_coverage NUMERIC DEFAULT NULL,
  p_stress_scenario TEXT DEFAULT NULL, p_stress_loss_estimate NUMERIC DEFAULT NULL,
  p_exposure_graph JSONB DEFAULT NULL
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id UUID; v_prev_id UUID; v_hash TEXT;
BEGIN
  SELECT id INTO v_prev_id FROM systemic_risk_snapshots ORDER BY created_at DESC LIMIT 1;
  v_id := gen_random_uuid();
  v_hash := encode(sha256((v_id || p_snapshot_type || p_network_risk_score::TEXT || COALESCE(v_prev_id::TEXT, 'genesis') || now()::TEXT)::bytea), 'hex');
  INSERT INTO systemic_risk_snapshots (id, snapshot_type, network_risk_score, network_health_index, total_gross_exposure, total_net_exposure, concentration_index, max_contagion_depth, contagion_probability, guarantee_fund_coverage_ratio, stress_scenario, stress_loss_estimate, exposure_graph_snapshot, snapshot_hash, previous_snapshot_id)
  VALUES (v_id, p_snapshot_type, p_network_risk_score, p_network_health_index, p_total_gross_exposure, p_total_net_exposure, p_concentration_index, p_max_contagion_depth, p_contagion_probability, p_guarantee_fund_coverage, p_stress_scenario, p_stress_loss_estimate, p_exposure_graph, v_hash, v_prev_id);
  RETURN v_id;
END; $$;

-- ============================================================
-- RLS Policies
-- ============================================================
CREATE POLICY "Admins can manage risk predictions" ON public.risk_predictions FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);
CREATE POLICY "Admins can manage behavioral profiles" ON public.behavioral_profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);
CREATE POLICY "Admins can manage systemic snapshots" ON public.systemic_risk_snapshots FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);
CREATE POLICY "Admins can manage ai control actions" ON public.ai_control_actions FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);
CREATE POLICY "Admins can manage finality confidence" ON public.finality_confidence FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);
CREATE POLICY "Admins can manage liquidity market state" ON public.liquidity_market_state FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);
CREATE POLICY "Admins can manage governance decisions" ON public.protocol_governance_decisions FOR ALL USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);
