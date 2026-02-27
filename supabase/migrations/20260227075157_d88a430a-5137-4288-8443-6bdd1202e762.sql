
-- PHASE 2.5 FIX: Use IF NOT EXISTS for all tables

CREATE TABLE IF NOT EXISTS public.ai_simulation_runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  simulation_type TEXT NOT NULL,
  trigger_type TEXT NOT NULL,
  trigger_id UUID,
  scenario_name TEXT NOT NULL,
  scenario_params JSONB NOT NULL,
  initial_state_snapshot_id UUID REFERENCES public.systemic_risk_snapshots(id),
  projected_outcomes JSONB,
  impact_forecast JSONB,
  risk_delta JSONB,
  confidence NUMERIC(5,4),
  recommended_action TEXT,
  recommended_params JSONB,
  monte_carlo_iterations INTEGER,
  percentile_5 JSONB,
  percentile_50 JSONB,
  percentile_95 JSONB,
  tail_risk_estimate NUMERIC(20,4),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','running','completed','failed','approved','rejected')),
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  resulting_action_id UUID REFERENCES public.ai_control_actions(id),
  simulation_hash TEXT,
  execution_time_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);
ALTER TABLE public.ai_simulation_runs ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_simulation_runs_type ON public.ai_simulation_runs(simulation_type, status);

CREATE TABLE IF NOT EXISTS public.ml_model_registry (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  model_name TEXT NOT NULL,
  model_version TEXT NOT NULL,
  model_type TEXT NOT NULL,
  training_dataset_hash TEXT,
  training_samples_count INTEGER,
  training_started_at TIMESTAMPTZ,
  training_completed_at TIMESTAMPTZ,
  hyperparameters JSONB,
  accuracy NUMERIC(5,4),
  precision_score NUMERIC(5,4),
  recall NUMERIC(5,4),
  f1_score NUMERIC(5,4),
  auc_roc NUMERIC(5,4),
  custom_metrics JSONB,
  feature_drift_score NUMERIC(5,4) DEFAULT 0,
  concept_drift_score NUMERIC(5,4) DEFAULT 0,
  prediction_drift_score NUMERIC(5,4) DEFAULT 0,
  drift_alert_threshold NUMERIC(5,4) DEFAULT 0.15,
  last_drift_check_at TIMESTAMPTZ,
  drift_status TEXT DEFAULT 'stable' CHECK (drift_status IN ('stable','warning','critical','retrain_required')),
  status TEXT DEFAULT 'staging' CHECK (status IN ('staging','active','degraded','retired','archived')),
  promoted_at TIMESTAMPTZ,
  retired_at TIMESTAMPTZ,
  retired_reason TEXT,
  model_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(model_name, model_version)
);
ALTER TABLE public.ml_model_registry ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_ml_model_registry_name ON public.ml_model_registry(model_name, status);

CREATE TABLE IF NOT EXISTS public.ml_drift_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  model_id UUID NOT NULL REFERENCES public.ml_model_registry(id),
  drift_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low','medium','high','critical')),
  affected_features TEXT[],
  drift_magnitude NUMERIC(8,6),
  baseline_distribution JSONB,
  current_distribution JSONB,
  statistical_test TEXT,
  test_statistic NUMERIC(10,6),
  p_value NUMERIC(10,8),
  estimated_accuracy_impact NUMERIC(5,4),
  affected_predictions_count INTEGER,
  auto_action TEXT,
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,
  event_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ml_drift_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_ml_drift_events_model ON public.ml_drift_events(model_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.ai_reasoning_graphs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  source_type TEXT NOT NULL,
  source_id UUID NOT NULL,
  graph_version TEXT NOT NULL DEFAULT 'v1',
  root_node_id TEXT NOT NULL,
  nodes JSONB NOT NULL,
  edges JSONB NOT NULL,
  reasoning_model TEXT,
  reasoning_model_version TEXT,
  total_nodes INTEGER,
  total_edges INTEGER,
  max_depth INTEGER,
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  review_status TEXT DEFAULT 'pending' CHECK (review_status IN ('pending','approved','flagged','rejected')),
  review_notes TEXT,
  graph_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_reasoning_graphs ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_reasoning_graphs_source ON public.ai_reasoning_graphs(source_type, source_id);

-- Extend existing governance_votes with weighted columns if missing
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='governance_votes' AND column_name='vote_weight') THEN
    ALTER TABLE public.governance_votes ADD COLUMN vote_weight NUMERIC(10,4) DEFAULT 1.0;
    ALTER TABLE public.governance_votes ADD COLUMN stake_weight NUMERIC(10,4) DEFAULT 1.0;
    ALTER TABLE public.governance_votes ADD COLUMN reputation_weight NUMERIC(5,4) DEFAULT 1.0;
    ALTER TABLE public.governance_votes ADD COLUMN effective_weight NUMERIC(10,4);
    ALTER TABLE public.governance_votes ADD COLUMN ai_recommendation TEXT;
    ALTER TABLE public.governance_votes ADD COLUMN followed_ai BOOLEAN;
    ALTER TABLE public.governance_votes ADD COLUMN vote_hash TEXT;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.finality_risk_factors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  finality_confidence_id UUID NOT NULL REFERENCES public.finality_confidence(id),
  byzantine_failure_probability NUMERIC(8,6),
  byzantine_threshold_pct NUMERIC(5,4),
  active_byzantine_suspects TEXT[],
  network_partition_risk NUMERIC(5,4),
  avg_validator_latency_ms INTEGER,
  latency_variance_ms INTEGER,
  geographic_concentration_score NUMERIC(5,4),
  validator_correlation_matrix JSONB,
  correlated_validator_groups JSONB,
  max_correlated_stake_pct NUMERIC(5,4),
  challenge_probability NUMERIC(5,4),
  historical_challenge_rate NUMERIC(5,4),
  risk_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.finality_risk_factors ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_finality_risk_confidence ON public.finality_risk_factors(finality_confidence_id);

CREATE TABLE IF NOT EXISTS public.liquidity_elasticity_models (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  corridor_id UUID,
  currency_pair TEXT NOT NULL,
  price_elasticity NUMERIC(8,4),
  demand_curve JSONB,
  supply_curve JSONB,
  equilibrium_fee_bps NUMERIC(8,2),
  participant_sensitivity_scores JSONB,
  adversarial_scenarios JSONB,
  gaming_risk_score NUMERIC(5,4),
  model_id UUID REFERENCES public.ml_model_registry(id),
  prediction_accuracy_7d NUMERIC(5,4),
  last_calibrated_at TIMESTAMPTZ,
  calibration_data_points INTEGER,
  elasticity_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.liquidity_elasticity_models ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_liquidity_elasticity_pair ON public.liquidity_elasticity_models(currency_pair);

-- Behavioral profiles ML audit columns
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='behavioral_profiles' AND column_name='embedding_version') THEN
    ALTER TABLE public.behavioral_profiles ADD COLUMN embedding_version TEXT;
    ALTER TABLE public.behavioral_profiles ADD COLUMN embedding_model_id UUID;
    ALTER TABLE public.behavioral_profiles ADD COLUMN training_dataset_hash TEXT;
    ALTER TABLE public.behavioral_profiles ADD COLUMN drift_score NUMERIC(5,4) DEFAULT 0;
  END IF;
END $$;

-- RPCs
CREATE OR REPLACE FUNCTION public.run_ai_simulation(
  p_simulation_type TEXT, p_trigger_type TEXT, p_trigger_id UUID,
  p_scenario_name TEXT, p_scenario_params JSONB,
  p_monte_carlo_iterations INTEGER DEFAULT NULL
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id UUID; v_snapshot_id UUID; v_hash TEXT;
BEGIN
  SELECT id INTO v_snapshot_id FROM systemic_risk_snapshots ORDER BY created_at DESC LIMIT 1;
  v_id := gen_random_uuid();
  v_hash := encode(sha256((v_id || p_simulation_type || p_scenario_name || now()::TEXT)::bytea), 'hex');
  INSERT INTO ai_simulation_runs (id, simulation_type, trigger_type, trigger_id, scenario_name, scenario_params, initial_state_snapshot_id, monte_carlo_iterations, simulation_hash, status)
  VALUES (v_id, p_simulation_type, p_trigger_type, p_trigger_id, p_scenario_name, p_scenario_params, v_snapshot_id, p_monte_carlo_iterations, v_hash, 'pending');
  RETURN v_id;
END; $$;

CREATE OR REPLACE FUNCTION public.cast_governance_vote(
  p_decision_id UUID, p_voter_id TEXT, p_voter_type TEXT, p_vote TEXT,
  p_vote_weight NUMERIC DEFAULT 1.0, p_stake_weight NUMERIC DEFAULT 1.0,
  p_reputation_weight NUMERIC DEFAULT 1.0, p_reasoning TEXT DEFAULT NULL,
  p_ai_recommendation TEXT DEFAULT NULL
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id UUID; v_effective NUMERIC; v_hash TEXT;
BEGIN
  v_id := gen_random_uuid();
  v_effective := p_vote_weight * p_stake_weight * p_reputation_weight;
  v_hash := encode(sha256((v_id || p_decision_id::TEXT || p_voter_id || p_vote || now()::TEXT)::bytea), 'hex');
  INSERT INTO governance_votes (id, decision_id, voter_id, voter_type, vote, vote_weight, stake_weight, reputation_weight, effective_weight, reasoning, ai_recommendation, followed_ai, vote_hash)
  VALUES (v_id, p_decision_id, p_voter_id, p_voter_type, p_vote, p_vote_weight, p_stake_weight, p_reputation_weight, v_effective, p_reasoning, p_ai_recommendation, CASE WHEN p_ai_recommendation IS NOT NULL AND p_ai_recommendation = p_vote THEN true ELSE false END, v_hash);
  UPDATE protocol_governance_decisions SET
    votes_for = votes_for + CASE WHEN p_vote = 'for' THEN 1 ELSE 0 END,
    votes_against = votes_against + CASE WHEN p_vote = 'against' THEN 1 ELSE 0 END,
    votes_abstain = votes_abstain + CASE WHEN p_vote = 'abstain' THEN 1 ELSE 0 END,
    updated_at = now()
  WHERE id = p_decision_id;
  RETURN v_id;
END; $$;

-- RLS
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='ai_simulation_runs' AND policyname='Admins can manage simulation runs') THEN
    CREATE POLICY "Admins can manage simulation runs" ON public.ai_simulation_runs FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='ml_model_registry' AND policyname='Admins can manage ml model registry') THEN
    CREATE POLICY "Admins can manage ml model registry" ON public.ml_model_registry FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='ml_drift_events' AND policyname='Admins can manage ml drift events') THEN
    CREATE POLICY "Admins can manage ml drift events" ON public.ml_drift_events FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='ai_reasoning_graphs' AND policyname='Admins can manage reasoning graphs') THEN
    CREATE POLICY "Admins can manage reasoning graphs" ON public.ai_reasoning_graphs FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='finality_risk_factors' AND policyname='Admins can manage finality risk factors') THEN
    CREATE POLICY "Admins can manage finality risk factors" ON public.finality_risk_factors FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='liquidity_elasticity_models' AND policyname='Admins can manage liquidity elasticity') THEN
    CREATE POLICY "Admins can manage liquidity elasticity" ON public.liquidity_elasticity_models FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin')));
  END IF;
END $$;
