
-- Create the immutability guard function first
CREATE OR REPLACE FUNCTION public.prevent_modification()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Modification of finalized records is not allowed on table %', TG_TABLE_NAME;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- =============================================================
-- TIER-0+ UNIVERSAL FINANCIAL INFRASTRUCTURE KERNEL
-- Circuit Breaker + Exposure Limits + RTGS Queue + Cross-Asset
-- =============================================================

-- 1. PARTICIPANT EXPOSURE LIMITS
CREATE TABLE IF NOT EXISTS public.participant_exposure_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id TEXT NOT NULL,
  asset_type TEXT NOT NULL DEFAULT 'fiat',
  currency TEXT NOT NULL DEFAULT 'EUR',
  max_gross_exposure NUMERIC NOT NULL,
  max_net_exposure NUMERIC NOT NULL,
  intraday_limit NUMERIC,
  current_gross_exposure NUMERIC NOT NULL DEFAULT 0,
  current_net_exposure NUMERIC NOT NULL DEFAULT 0,
  limit_utilization_pct NUMERIC GENERATED ALWAYS AS (
    CASE WHEN max_gross_exposure > 0 
      THEN ROUND((current_gross_exposure / max_gross_exposure) * 100, 2) 
      ELSE 0 
    END
  ) STORED,
  breach_count INTEGER NOT NULL DEFAULT 0,
  last_breach_at TIMESTAMPTZ,
  is_frozen BOOLEAN NOT NULL DEFAULT false,
  frozen_at TIMESTAMPTZ,
  frozen_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(participant_id, asset_type, currency)
);

ALTER TABLE public.participant_exposure_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on participant_exposure_limits"
  ON public.participant_exposure_limits FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX idx_exposure_limits_participant ON public.participant_exposure_limits(participant_id, asset_type);
CREATE INDEX idx_exposure_limits_frozen ON public.participant_exposure_limits(is_frozen) WHERE is_frozen = true;

-- 2. CIRCUIT BREAKER RULES
CREATE TABLE IF NOT EXISTS public.settlement_circuit_breakers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_name TEXT NOT NULL UNIQUE,
  rule_type TEXT NOT NULL CHECK (rule_type IN ('participant_exposure', 'network_liquidity', 'epoch_volume', 'failure_rate', 'custom')),
  threshold_value NUMERIC NOT NULL,
  threshold_unit TEXT NOT NULL DEFAULT 'percent',
  cooldown_seconds INTEGER NOT NULL DEFAULT 300,
  action_on_trigger TEXT NOT NULL DEFAULT 'freeze_reservations' CHECK (action_on_trigger IN ('freeze_reservations', 'trigger_contingency', 'halt_settlement', 'alert_only')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  priority INTEGER NOT NULL DEFAULT 100,
  conditions JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.settlement_circuit_breakers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on settlement_circuit_breakers"
  ON public.settlement_circuit_breakers FOR ALL USING (true) WITH CHECK (true);

-- 3. CIRCUIT BREAKER EVENTS (immutable)
CREATE TABLE IF NOT EXISTS public.circuit_breaker_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_id UUID NOT NULL REFERENCES public.settlement_circuit_breakers(id),
  event_type TEXT NOT NULL CHECK (event_type IN ('triggered', 'cooldown_started', 'cooldown_expired', 'manually_reset', 'escalated')),
  triggered_value NUMERIC,
  threshold_at_trigger NUMERIC,
  affected_participants TEXT[],
  affected_epoch_id TEXT,
  action_taken TEXT NOT NULL,
  resolved_at TIMESTAMPTZ,
  resolved_by TEXT,
  resolution_notes TEXT,
  event_hash TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.circuit_breaker_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on circuit_breaker_events"
  ON public.circuit_breaker_events FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX idx_cb_events_rule ON public.circuit_breaker_events(rule_id, created_at DESC);
CREATE INDEX idx_cb_events_epoch ON public.circuit_breaker_events(affected_epoch_id) WHERE affected_epoch_id IS NOT NULL;

CREATE TRIGGER immutable_circuit_breaker_events
  BEFORE UPDATE OR DELETE ON public.circuit_breaker_events
  FOR EACH ROW EXECUTE FUNCTION public.prevent_modification();

CREATE OR REPLACE FUNCTION public.generate_circuit_breaker_event_hash()
RETURNS TRIGGER AS $$
BEGIN
  NEW.event_hash := encode(
    sha256(
      (COALESCE(NEW.rule_id::text, '') || '|' ||
       COALESCE(NEW.event_type, '') || '|' ||
       COALESCE(NEW.triggered_value::text, '') || '|' ||
       COALESCE(NEW.action_taken, '') || '|' ||
       COALESCE(NEW.created_at::text, ''))::bytea
    ), 'hex'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER hash_circuit_breaker_event
  BEFORE INSERT ON public.circuit_breaker_events
  FOR EACH ROW EXECUTE FUNCTION public.generate_circuit_breaker_event_hash();

-- 4. RTGS SETTLEMENT QUEUE
CREATE TABLE IF NOT EXISTS public.settlement_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  epoch_id TEXT NOT NULL,
  participant_id TEXT NOT NULL,
  counterparty_id TEXT,
  asset_type TEXT NOT NULL DEFAULT 'fiat',
  currency TEXT NOT NULL DEFAULT 'EUR',
  amount NUMERIC NOT NULL,
  priority INTEGER NOT NULL DEFAULT 100,
  queue_position INTEGER,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'settled', 'deferred', 'cancelled', 'failed')),
  deferred_reason TEXT,
  deferred_until TIMESTAMPTZ,
  settlement_attempt INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  settled_at TIMESTAMPTZ,
  queue_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.settlement_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on settlement_queue"
  ON public.settlement_queue FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX idx_settlement_queue_status ON public.settlement_queue(status, priority, created_at);
CREATE INDEX idx_settlement_queue_epoch ON public.settlement_queue(epoch_id, participant_id);
CREATE INDEX idx_settlement_queue_deferred ON public.settlement_queue(deferred_until) WHERE status = 'deferred';

-- 5. CROSS-ASSET COLLATERAL REGISTRY
CREATE TABLE IF NOT EXISTS public.cross_asset_collateral (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id TEXT NOT NULL,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('fiat', 'crypto', 'securities', 'commodities', 'tokenized_asset')),
  asset_identifier TEXT NOT NULL,
  quantity NUMERIC NOT NULL,
  unit_value NUMERIC NOT NULL,
  total_value NUMERIC GENERATED ALWAYS AS (quantity * unit_value) STORED,
  valuation_currency TEXT NOT NULL DEFAULT 'EUR',
  haircut_pct NUMERIC NOT NULL DEFAULT 0,
  effective_value NUMERIC GENERATED ALWAYS AS (quantity * unit_value * (1 - haircut_pct / 100)) STORED,
  pledge_status TEXT NOT NULL DEFAULT 'available' CHECK (pledge_status IN ('available', 'pledged', 'partially_pledged', 'liquidating', 'released')),
  pledged_to_epoch TEXT,
  pledged_amount NUMERIC DEFAULT 0,
  last_valuation_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  valuation_source TEXT,
  collateral_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.cross_asset_collateral ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on cross_asset_collateral"
  ON public.cross_asset_collateral FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX idx_collateral_participant ON public.cross_asset_collateral(participant_id, asset_type);
CREATE INDEX idx_collateral_pledged ON public.cross_asset_collateral(pledge_status) WHERE pledge_status IN ('pledged', 'partially_pledged');

-- 6. SETTLEMENT GUARANTEE FUND
CREATE TABLE IF NOT EXISTS public.settlement_guarantee_fund (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fund_name TEXT NOT NULL DEFAULT 'default',
  participant_id TEXT NOT NULL,
  contribution_amount NUMERIC NOT NULL,
  contribution_currency TEXT NOT NULL DEFAULT 'EUR',
  contribution_type TEXT NOT NULL DEFAULT 'mandatory' CHECK (contribution_type IN ('mandatory', 'voluntary', 'penalty_funded')),
  effective_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  effective_until TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  utilization_amount NUMERIC NOT NULL DEFAULT 0,
  available_amount NUMERIC GENERATED ALWAYS AS (contribution_amount - utilization_amount) STORED,
  last_utilized_at TIMESTAMPTZ,
  contribution_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.settlement_guarantee_fund ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on settlement_guarantee_fund"
  ON public.settlement_guarantee_fund FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX idx_guarantee_fund_participant ON public.settlement_guarantee_fund(participant_id, is_active);

-- 7. LIQUIDITY STRESS MONITOR (immutable)
CREATE TABLE IF NOT EXISTS public.liquidity_stress_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_type TEXT NOT NULL CHECK (snapshot_type IN ('scheduled', 'on_demand', 'circuit_breaker', 'pre_epoch')),
  total_network_liquidity NUMERIC NOT NULL,
  total_reserved_liquidity NUMERIC NOT NULL,
  total_available_liquidity NUMERIC GENERATED ALWAYS AS (total_network_liquidity - total_reserved_liquidity) STORED,
  utilization_pct NUMERIC NOT NULL,
  participant_count INTEGER NOT NULL,
  stressed_participant_count INTEGER NOT NULL DEFAULT 0,
  breach_participant_count INTEGER NOT NULL DEFAULT 0,
  participant_details JSONB,
  stress_scenario TEXT,
  stress_result JSONB,
  snapshot_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.liquidity_stress_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on liquidity_stress_snapshots"
  ON public.liquidity_stress_snapshots FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX idx_stress_snapshots_type ON public.liquidity_stress_snapshots(snapshot_type, created_at DESC);

CREATE TRIGGER immutable_liquidity_stress_snapshots
  BEFORE UPDATE OR DELETE ON public.liquidity_stress_snapshots
  FOR EACH ROW EXECUTE FUNCTION public.prevent_modification();

CREATE OR REPLACE FUNCTION public.generate_stress_snapshot_hash()
RETURNS TRIGGER AS $$
BEGIN
  NEW.snapshot_hash := encode(
    sha256(
      (COALESCE(NEW.snapshot_type, '') || '|' ||
       COALESCE(NEW.total_network_liquidity::text, '') || '|' ||
       COALESCE(NEW.total_reserved_liquidity::text, '') || '|' ||
       COALESCE(NEW.utilization_pct::text, '') || '|' ||
       COALESCE(NEW.participant_count::text, '') || '|' ||
       COALESCE(NEW.created_at::text, ''))::bytea
    ), 'hex'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER hash_stress_snapshot
  BEFORE INSERT ON public.liquidity_stress_snapshots
  FOR EACH ROW EXECUTE FUNCTION public.generate_stress_snapshot_hash();

-- 8. RPC: CHECK EXPOSURE BEFORE RESERVATION
CREATE OR REPLACE FUNCTION public.check_and_reserve_exposure(
  p_participant_id TEXT,
  p_amount NUMERIC,
  p_asset_type TEXT DEFAULT 'fiat',
  p_currency TEXT DEFAULT 'EUR'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit RECORD;
  v_breached_rules JSONB := '[]'::JSONB;
  v_cb_rule RECORD;
BEGIN
  SELECT * INTO v_limit
  FROM participant_exposure_limits
  WHERE participant_id = p_participant_id
    AND asset_type = p_asset_type
    AND currency = p_currency
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'No exposure limits configured');
  END IF;

  IF v_limit.is_frozen THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'Participant frozen: ' || COALESCE(v_limit.frozen_reason, 'unknown'));
  END IF;

  IF (v_limit.current_gross_exposure + p_amount) > v_limit.max_gross_exposure THEN
    FOR v_cb_rule IN
      SELECT * FROM settlement_circuit_breakers
      WHERE rule_type = 'participant_exposure' AND is_active = true
      ORDER BY priority
    LOOP
      INSERT INTO circuit_breaker_events (rule_id, event_type, triggered_value, threshold_at_trigger, affected_participants, action_taken)
      VALUES (v_cb_rule.id, 'triggered', v_limit.current_gross_exposure + p_amount, v_limit.max_gross_exposure, ARRAY[p_participant_id], v_cb_rule.action_on_trigger);
      
      v_breached_rules := v_breached_rules || jsonb_build_object('rule', v_cb_rule.rule_name, 'action', v_cb_rule.action_on_trigger);
      
      IF v_cb_rule.action_on_trigger IN ('freeze_reservations', 'halt_settlement') THEN
        UPDATE participant_exposure_limits
        SET is_frozen = true, frozen_at = now(), frozen_reason = 'Circuit breaker: ' || v_cb_rule.rule_name,
            breach_count = breach_count + 1, last_breach_at = now()
        WHERE id = v_limit.id;
        
        RETURN jsonb_build_object('allowed', false, 'reason', 'Circuit breaker triggered', 'breached_rules', v_breached_rules);
      END IF;
    END LOOP;

    UPDATE participant_exposure_limits SET breach_count = breach_count + 1, last_breach_at = now() WHERE id = v_limit.id;
    RETURN jsonb_build_object('allowed', false, 'reason', 'Gross exposure limit exceeded', 'current', v_limit.current_gross_exposure, 'requested', p_amount, 'limit', v_limit.max_gross_exposure);
  END IF;

  IF v_limit.intraday_limit IS NOT NULL AND (v_limit.current_gross_exposure + p_amount) > v_limit.intraday_limit THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'Intraday limit exceeded');
  END IF;

  UPDATE participant_exposure_limits
  SET current_gross_exposure = current_gross_exposure + p_amount,
      current_net_exposure = current_net_exposure + p_amount,
      updated_at = now()
  WHERE id = v_limit.id;

  RETURN jsonb_build_object('allowed', true, 'new_gross_exposure', v_limit.current_gross_exposure + p_amount, 'utilization_pct', ROUND(((v_limit.current_gross_exposure + p_amount) / v_limit.max_gross_exposure) * 100, 2));
END;
$$;

-- 9. RPC: NETWORK LIQUIDITY STRESS CHECK
CREATE OR REPLACE FUNCTION public.run_liquidity_stress_check(
  p_snapshot_type TEXT DEFAULT 'on_demand',
  p_stress_scenario TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_liquidity NUMERIC := 0;
  v_total_reserved NUMERIC := 0;
  v_utilization NUMERIC;
  v_participant_count INTEGER;
  v_stressed_count INTEGER := 0;
  v_breach_count INTEGER := 0;
  v_participant_details JSONB;
  v_cb_rule RECORD;
  v_snapshot_id UUID;
BEGIN
  SELECT COUNT(*), COALESCE(SUM(max_gross_exposure), 0), COALESCE(SUM(current_gross_exposure), 0)
  INTO v_participant_count, v_total_liquidity, v_total_reserved
  FROM participant_exposure_limits WHERE is_frozen = false;

  v_utilization := CASE WHEN v_total_liquidity > 0 THEN ROUND((v_total_reserved / v_total_liquidity) * 100, 2) ELSE 0 END;

  SELECT COUNT(*) INTO v_stressed_count FROM participant_exposure_limits
  WHERE is_frozen = false AND max_gross_exposure > 0 AND (current_gross_exposure / max_gross_exposure) > 0.8;

  SELECT COUNT(*) INTO v_breach_count FROM participant_exposure_limits
  WHERE is_frozen = false AND max_gross_exposure > 0 AND (current_gross_exposure / max_gross_exposure) > 0.95;

  SELECT jsonb_agg(jsonb_build_object(
    'participant_id', participant_id,
    'utilization_pct', CASE WHEN max_gross_exposure > 0 THEN ROUND((current_gross_exposure / max_gross_exposure) * 100, 2) ELSE 0 END,
    'is_frozen', is_frozen
  )) INTO v_participant_details FROM participant_exposure_limits;

  INSERT INTO liquidity_stress_snapshots (
    snapshot_type, total_network_liquidity, total_reserved_liquidity,
    utilization_pct, participant_count, stressed_participant_count,
    breach_participant_count, participant_details, stress_scenario
  ) VALUES (
    p_snapshot_type, v_total_liquidity, v_total_reserved,
    v_utilization, v_participant_count, v_stressed_count,
    v_breach_count, v_participant_details, p_stress_scenario
  ) RETURNING id INTO v_snapshot_id;

  FOR v_cb_rule IN
    SELECT * FROM settlement_circuit_breakers
    WHERE rule_type = 'network_liquidity' AND is_active = true ORDER BY priority
  LOOP
    IF v_utilization >= v_cb_rule.threshold_value THEN
      INSERT INTO circuit_breaker_events (rule_id, event_type, triggered_value, threshold_at_trigger, action_taken, metadata)
      VALUES (v_cb_rule.id, 'triggered', v_utilization, v_cb_rule.threshold_value, v_cb_rule.action_on_trigger,
              jsonb_build_object('snapshot_id', v_snapshot_id, 'stressed_participants', v_stressed_count));
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'snapshot_id', v_snapshot_id, 'total_liquidity', v_total_liquidity,
    'total_reserved', v_total_reserved, 'utilization_pct', v_utilization,
    'participant_count', v_participant_count, 'stressed_count', v_stressed_count,
    'breach_count', v_breach_count, 'circuit_breakers_checked', true
  );
END;
$$;

-- 10. RPC: RTGS-STYLE SETTLEMENT QUEUE PROCESSING
CREATE OR REPLACE FUNCTION public.process_settlement_queue(
  p_epoch_id TEXT,
  p_max_items INTEGER DEFAULT 100
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item RECORD;
  v_processed INTEGER := 0;
  v_settled INTEGER := 0;
  v_deferred INTEGER := 0;
  v_failed INTEGER := 0;
  v_exposure_check JSONB;
BEGIN
  FOR v_item IN
    SELECT * FROM settlement_queue
    WHERE epoch_id = p_epoch_id AND status = 'queued'
    ORDER BY priority ASC, created_at ASC
    LIMIT p_max_items
    FOR UPDATE SKIP LOCKED
  LOOP
    v_processed := v_processed + 1;
    UPDATE settlement_queue SET status = 'processing', updated_at = now() WHERE id = v_item.id;

    v_exposure_check := check_and_reserve_exposure(v_item.participant_id, v_item.amount, v_item.asset_type, v_item.currency);

    IF (v_exposure_check->>'allowed')::boolean THEN
      UPDATE settlement_queue SET status = 'settled', settled_at = now(), settlement_attempt = settlement_attempt + 1, updated_at = now() WHERE id = v_item.id;
      v_settled := v_settled + 1;
    ELSE
      IF v_item.settlement_attempt + 1 >= v_item.max_attempts THEN
        UPDATE settlement_queue SET status = 'failed', deferred_reason = v_exposure_check->>'reason', settlement_attempt = settlement_attempt + 1, updated_at = now() WHERE id = v_item.id;
        v_failed := v_failed + 1;
      ELSE
        UPDATE settlement_queue SET status = 'deferred', deferred_reason = v_exposure_check->>'reason', deferred_until = now() + interval '5 minutes', settlement_attempt = settlement_attempt + 1, updated_at = now() WHERE id = v_item.id;
        v_deferred := v_deferred + 1;
      END IF;
    END IF;
  END LOOP;

  RETURN jsonb_build_object('epoch_id', p_epoch_id, 'processed', v_processed, 'settled', v_settled, 'deferred', v_deferred, 'failed', v_failed);
END;
$$;

-- 11. DEFAULT CIRCUIT BREAKER RULES
INSERT INTO public.settlement_circuit_breakers (rule_name, rule_type, threshold_value, threshold_unit, cooldown_seconds, action_on_trigger, priority) VALUES
  ('participant_gross_exposure_breach', 'participant_exposure', 100, 'percent', 600, 'freeze_reservations', 10),
  ('network_liquidity_warning', 'network_liquidity', 80, 'percent', 300, 'alert_only', 50),
  ('network_liquidity_critical', 'network_liquidity', 95, 'percent', 900, 'freeze_reservations', 20),
  ('epoch_failure_rate_high', 'failure_rate', 15, 'percent', 600, 'trigger_contingency', 30)
ON CONFLICT (rule_name) DO NOTHING;
