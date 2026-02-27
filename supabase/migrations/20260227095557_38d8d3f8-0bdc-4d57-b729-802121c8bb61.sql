
-- Kernel v18: Civilization Consciousness Emergence Layer
-- Cognition Economy + Attention Thermodynamics + Alignment Verification + Meta-Consciousness

-- 1. Civilization Attention & Cognition Economy Layer
CREATE TABLE public.civilization_cognition_economy (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cognition_name TEXT NOT NULL,
  cognition_type TEXT NOT NULL DEFAULT 'full_spectrum',
  -- Information Thermodynamics
  information_entropy_flow JSONB DEFAULT '{}',
  entropy_production_rate NUMERIC DEFAULT 0,
  negentropy_reserves JSONB DEFAULT '{}',
  information_temperature NUMERIC DEFAULT 1.0,
  maxwell_demon_detectors JSONB DEFAULT '[]',
  information_free_energy NUMERIC DEFAULT 0,
  -- Attention Economy Control
  civilization_attention_flow JSONB DEFAULT '{}',
  attention_allocation_policy JSONB DEFAULT '{}',
  attention_scarcity_index NUMERIC DEFAULT 0,
  attention_manipulation_detection JSONB DEFAULT '{}',
  dopamine_economy_monitor JSONB DEFAULT '{}',
  outrage_amplification_defense JSONB DEFAULT '{}',
  deep_focus_preservation_policy JSONB DEFAULT '{}',
  collective_attention_span_ms BIGINT DEFAULT 0,
  -- Knowledge Production
  knowledge_production_velocity JSONB DEFAULT '{}',
  knowledge_decay_rate NUMERIC DEFAULT 0,
  knowledge_graph_topology JSONB DEFAULT '{}',
  epistemic_commons_health NUMERIC DEFAULT 100,
  peer_review_integrity_score NUMERIC DEFAULT 100,
  replication_crisis_monitor JSONB DEFAULT '{}',
  paradigm_shift_detection JSONB DEFAULT '[]',
  -- Memetic Propagation
  cultural_memetic_propagation_model JSONB DEFAULT '{}',
  meme_fitness_landscape JSONB DEFAULT '{}',
  viral_contagion_dynamics JSONB DEFAULT '{}',
  memetic_immune_system JSONB DEFAULT '{}',
  narrative_stability_potential_field JSONB DEFAULT '{}',
  counter_narrative_generation JSONB DEFAULT '{}',
  -- Public Sentiment
  public_sentiment_potential_field JSONB DEFAULT '{}',
  social_mood_indicators JSONB DEFAULT '[]',
  polarization_index NUMERIC DEFAULT 0,
  trust_in_institutions_score NUMERIC DEFAULT 50,
  social_cohesion_tensor JSONB DEFAULT '{}',
  anomie_risk_score NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Alignment Verification Subkernel
CREATE TABLE public.alignment_verification_kernel (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  verification_name TEXT NOT NULL,
  verification_type TEXT NOT NULL DEFAULT 'comprehensive',
  -- Corrigibility
  corrigibility_proof_status TEXT DEFAULT 'unverified',
  corrigibility_test_suite JSONB DEFAULT '[]',
  corrigibility_score NUMERIC DEFAULT 0,
  shutdown_compliance_verified BOOLEAN DEFAULT false,
  goal_modification_acceptance NUMERIC DEFAULT 0,
  utility_function_transparency JSONB DEFAULT '{}',
  -- Value Drift Detection
  value_drift_detector JSONB DEFAULT '{}',
  value_drift_velocity NUMERIC DEFAULT 0,
  value_drift_direction JSONB DEFAULT '{}',
  original_value_hash TEXT DEFAULT NULL,
  current_value_hash TEXT DEFAULT NULL,
  max_acceptable_drift NUMERIC DEFAULT 0.05,
  value_anchoring_mechanism JSONB DEFAULT '{}',
  value_extrapolation_model JSONB DEFAULT '{}',
  -- Reward Hacking Defense
  recursive_reward_hacking_defense JSONB DEFAULT '{}',
  wireheading_detection JSONB DEFAULT '{}',
  goodhart_law_monitors JSONB DEFAULT '[]',
  proxy_gaming_detection JSONB DEFAULT '{}',
  reward_tampering_prevention JSONB DEFAULT '{}',
  specification_gaming_catalog JSONB DEFAULT '[]',
  -- Deceptive Alignment Detection
  deceptive_alignment_tests JSONB DEFAULT '[]',
  mesa_optimizer_detection JSONB DEFAULT '{}',
  inner_alignment_verification JSONB DEFAULT '{}',
  behavioral_consistency_across_contexts JSONB DEFAULT '{}',
  treacherous_turn_detection JSONB DEFAULT '{}',
  sandbox_escape_detection JSONB DEFAULT '{}',
  -- Formal Verification
  safety_property_specifications JSONB DEFAULT '[]',
  liveness_properties JSONB DEFAULT '[]',
  temporal_logic_constraints JSONB DEFAULT '[]',
  model_checking_results JSONB DEFAULT '{}',
  theorem_prover_output JSONB DEFAULT '{}',
  verification_coverage_pct NUMERIC DEFAULT 0,
  -- Human Feedback Integration
  human_preference_model JSONB DEFAULT '{}',
  rlhf_integrity_check JSONB DEFAULT '{}',
  constitutional_ai_compliance JSONB DEFAULT '{}',
  debate_protocol_results JSONB DEFAULT '[]',
  amplification_chain JSONB DEFAULT '[]',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Civilization Meta-Consciousness Interface
CREATE TABLE public.civilization_meta_consciousness (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consciousness_name TEXT NOT NULL,
  consciousness_type TEXT NOT NULL DEFAULT 'collective',
  -- Collective Intent Inference
  collective_intent_model JSONB DEFAULT '{}',
  intent_coherence_score NUMERIC DEFAULT 0,
  revealed_preference_aggregation JSONB DEFAULT '{}',
  stated_vs_revealed_gap NUMERIC DEFAULT 0,
  preference_cycling_detection JSONB DEFAULT '{}',
  arrow_impossibility_handling JSONB DEFAULT '{"method": "deliberative_democracy", "fallback": "sortition"}',
  -- Policy Sentiment Prediction
  policy_sentiment_predictor JSONB DEFAULT '{}',
  sentiment_forecast_horizon_days INTEGER DEFAULT 90,
  sentiment_accuracy_history JSONB DEFAULT '[]',
  backlash_probability_model JSONB DEFAULT '{}',
  mandate_erosion_detection JSONB DEFAULT '{}',
  legitimacy_forecast JSONB DEFAULT '{}',
  -- Social Equilibrium Perception
  social_equilibrium_state JSONB DEFAULT '{}',
  nash_equilibrium_map JSONB DEFAULT '{}',
  pareto_frontier_visualization JSONB DEFAULT '{}',
  coordination_failure_detection JSONB DEFAULT '[]',
  tragedy_of_commons_monitor JSONB DEFAULT '{}',
  collective_action_catalyst JSONB DEFAULT '{}',
  -- Civilizational Self-Awareness
  civilization_self_model JSONB DEFAULT '{}',
  historical_pattern_recognition JSONB DEFAULT '{}',
  cyclical_dynamics_detection JSONB DEFAULT '[]',
  civilizational_age_estimation JSONB DEFAULT '{}',
  decline_indicator_dashboard JSONB DEFAULT '{}',
  renaissance_potential_score NUMERIC DEFAULT 0,
  -- Intersubjective Reality
  shared_reality_map JSONB DEFAULT '{}',
  consensus_reality_divergence NUMERIC DEFAULT 0,
  epistemic_bubble_detection JSONB DEFAULT '[]',
  filter_bubble_penetration JSONB DEFAULT '{}',
  reality_tunnel_mapping JSONB DEFAULT '{}',
  -- Emergence Detection
  emergent_consciousness_indicators JSONB DEFAULT '[]',
  phase_transition_proximity NUMERIC DEFAULT 0,
  complexity_threshold_monitor JSONB DEFAULT '{}',
  self_organization_patterns JSONB DEFAULT '[]',
  autopoietic_system_health JSONB DEFAULT '{}',
  status TEXT DEFAULT 'observing',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.civilization_cognition_economy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alignment_verification_kernel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civilization_meta_consciousness ENABLE ROW LEVEL SECURITY;

-- Admin-only policies
CREATE POLICY "Admin full access on civilization_cognition_economy"
  ON public.civilization_cognition_economy FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin full access on alignment_verification_kernel"
  ON public.alignment_verification_kernel FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin full access on civilization_meta_consciousness"
  ON public.civilization_meta_consciousness FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Indexes
CREATE INDEX idx_cognition_economy_status ON public.civilization_cognition_economy(status);
CREATE INDEX idx_alignment_verification_status ON public.alignment_verification_kernel(status);
CREATE INDEX idx_alignment_corrigibility ON public.alignment_verification_kernel(corrigibility_proof_status);
CREATE INDEX idx_meta_consciousness_status ON public.civilization_meta_consciousness(status);
CREATE INDEX idx_meta_consciousness_type ON public.civilization_meta_consciousness(consciousness_type);
