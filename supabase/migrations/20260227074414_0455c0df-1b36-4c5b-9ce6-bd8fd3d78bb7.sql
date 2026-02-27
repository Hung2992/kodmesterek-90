
-- Fix: Create central_reserve_accounts first (missing from previous migration)
CREATE TABLE IF NOT EXISTS public.central_reserve_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  account_name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('settlement', 'guarantee_fund', 'liquidity_buffer', 'penalty_pool', 'operational')),
  currency TEXT NOT NULL DEFAULT 'EUR',
  balance NUMERIC NOT NULL DEFAULT 0 CHECK (balance >= 0),
  min_balance NUMERIC NOT NULL DEFAULT 0,
  max_balance NUMERIC,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'frozen', 'closed')),
  last_movement_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.central_reserve_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "central_reserve_accounts_service_role" ON public.central_reserve_accounts FOR ALL USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_cra_type ON public.central_reserve_accounts(account_type);
CREATE INDEX IF NOT EXISTS idx_cra_status ON public.central_reserve_accounts(status);

-- Now create guarantee_fund_drawdowns
CREATE TABLE IF NOT EXISTS public.guarantee_fund_drawdowns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  epoch_id UUID NOT NULL REFERENCES public.settlement_epochs(id),
  proposal_id UUID REFERENCES public.settlement_epoch_proposals(id),
  finality_proof_id UUID REFERENCES public.settlement_finality_proofs(id),
  drawdown_type TEXT NOT NULL CHECK (drawdown_type IN ('settlement_failure', 'participant_default', 'liquidity_shortfall', 'counterparty_contagion')),
  amount NUMERIC NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'EUR',
  reserve_account_id UUID REFERENCES public.central_reserve_accounts(id),
  reserve_balance_before NUMERIC NOT NULL,
  reserve_balance_after NUMERIC NOT NULL,
  failed_participant TEXT,
  failed_amount NUMERIC,
  recovery_strategy TEXT CHECK (recovery_strategy IN ('full_coverage', 'partial_coverage', 'netting', 'deferred')),
  recovered_amount NUMERIC DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'executed' CHECK (status IN ('pending', 'executed', 'reversed', 'partially_recovered', 'fully_recovered')),
  drawdown_hash TEXT,
  approved_by UUID,
  auto_triggered BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.guarantee_fund_drawdowns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "guarantee_fund_drawdowns_service_role" ON public.guarantee_fund_drawdowns FOR ALL USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_gfd_epoch ON public.guarantee_fund_drawdowns(epoch_id);
CREATE INDEX IF NOT EXISTS idx_gfd_status ON public.guarantee_fund_drawdowns(status);
CREATE INDEX IF NOT EXISTS idx_gfd_type ON public.guarantee_fund_drawdowns(drawdown_type);

CREATE TRIGGER prevent_drawdown_modification
  BEFORE UPDATE OR DELETE ON public.guarantee_fund_drawdowns
  FOR EACH ROW EXECUTE FUNCTION public.prevent_modification();

-- RPC: Execute guarantee drawdown
CREATE OR REPLACE FUNCTION public.execute_guarantee_drawdown(
  p_epoch_id UUID,
  p_proposal_id UUID DEFAULT NULL,
  p_drawdown_type TEXT DEFAULT 'settlement_failure',
  p_amount NUMERIC DEFAULT 0,
  p_currency TEXT DEFAULT 'EUR',
  p_failed_participant TEXT DEFAULT NULL,
  p_recovery_strategy TEXT DEFAULT 'full_coverage'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reserve RECORD;
  v_drawdown_id UUID;
  v_drawdown_hash TEXT;
  v_finality_proof_id UUID;
BEGIN
  SELECT * INTO v_reserve
  FROM central_reserve_accounts
  WHERE account_type = 'guarantee_fund' AND currency = p_currency AND status = 'active'
  LIMIT 1;

  IF v_reserve IS NULL THEN
    RAISE EXCEPTION 'No active guarantee fund for currency %', p_currency;
  END IF;
  IF v_reserve.balance < p_amount THEN
    RAISE EXCEPTION 'Insufficient guarantee fund: balance=%, required=%', v_reserve.balance, p_amount;
  END IF;

  SELECT id INTO v_finality_proof_id
  FROM settlement_finality_proofs WHERE epoch_id = p_epoch_id
  ORDER BY created_at DESC LIMIT 1;

  v_drawdown_hash := encode(sha256(
    (p_epoch_id::TEXT || '|' || p_amount::TEXT || '|' || p_drawdown_type || '|' || now()::TEXT)::BYTEA
  ), 'hex');

  INSERT INTO guarantee_fund_drawdowns (
    epoch_id, proposal_id, finality_proof_id,
    drawdown_type, amount, currency,
    reserve_account_id, reserve_balance_before, reserve_balance_after,
    failed_participant, failed_amount, recovery_strategy,
    drawdown_hash, auto_triggered
  ) VALUES (
    p_epoch_id, p_proposal_id, v_finality_proof_id,
    p_drawdown_type, p_amount, p_currency,
    v_reserve.id, v_reserve.balance, v_reserve.balance - p_amount,
    p_failed_participant, p_amount, p_recovery_strategy,
    v_drawdown_hash, true
  )
  RETURNING id INTO v_drawdown_id;

  UPDATE central_reserve_accounts
  SET balance = balance - p_amount, updated_at = now()
  WHERE id = v_reserve.id;

  RETURN jsonb_build_object(
    'drawdown_id', v_drawdown_id,
    'drawdown_hash', v_drawdown_hash,
    'amount', p_amount,
    'reserve_balance_before', v_reserve.balance,
    'reserve_balance_after', v_reserve.balance - p_amount,
    'recovery_strategy', p_recovery_strategy,
    'guarantee_fund_remaining_pct', ROUND(((v_reserve.balance - p_amount) / GREATEST(v_reserve.balance, 1)) * 100, 2)
  );
END;
$$;

-- RPC: Acquire settlement lock
CREATE OR REPLACE FUNCTION public.acquire_settlement_lock(
  p_epoch_id UUID,
  p_proposal_id UUID DEFAULT NULL,
  p_lock_type TEXT DEFAULT 'finality',
  p_region TEXT DEFAULT 'EU',
  p_duration_minutes INTEGER DEFAULT 10
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lock_id UUID;
  v_existing_lock UUID;
  v_lock_hash TEXT;
BEGIN
  SELECT id INTO v_existing_lock
  FROM settlement_locks WHERE region = p_region AND status = 'active' LIMIT 1;
  IF v_existing_lock IS NOT NULL THEN
    RAISE EXCEPTION 'Active settlement lock exists for region %: %', p_region, v_existing_lock;
  END IF;

  v_lock_hash := encode(sha256(
    (p_epoch_id::TEXT || '|' || p_region || '|' || p_lock_type || '|' || now()::TEXT)::BYTEA
  ), 'hex');

  INSERT INTO settlement_locks (epoch_id, proposal_id, lock_type, region, expected_release_at, lock_hash)
  VALUES (p_epoch_id, p_proposal_id, p_lock_type, p_region, now() + (p_duration_minutes || ' minutes')::INTERVAL, v_lock_hash)
  RETURNING id INTO v_lock_id;

  UPDATE network_backpressure_state
  SET active_locks = active_locks + 1, admission_rate_pct = GREATEST(admission_rate_pct - 20, 0), updated_at = now()
  WHERE region = p_region;

  RETURN v_lock_id;
END;
$$;

-- RPC: Release settlement lock
CREATE OR REPLACE FUNCTION public.release_settlement_lock(
  p_lock_id UUID,
  p_released_by UUID DEFAULT NULL,
  p_reason TEXT DEFAULT 'finality_complete'
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_lock RECORD;
BEGIN
  SELECT * INTO v_lock FROM settlement_locks WHERE id = p_lock_id AND status = 'active';
  IF v_lock IS NULL THEN RETURN false; END IF;

  UPDATE settlement_locks SET status = 'released', released_at = now(), released_by = p_released_by, release_reason = p_reason WHERE id = p_lock_id;
  UPDATE network_backpressure_state SET active_locks = GREATEST(active_locks - 1, 0), admission_rate_pct = LEAST(admission_rate_pct + 20, 100), updated_at = now() WHERE region = v_lock.region;
  RETURN true;
END;
$$;

-- RPC: Route settlement via optimal corridor
CREATE OR REPLACE FUNCTION public.route_settlement_corridor(
  p_transaction_id UUID,
  p_amount NUMERIC,
  p_source_currency TEXT,
  p_target_currency TEXT,
  p_source_region TEXT DEFAULT 'EU',
  p_target_region TEXT DEFAULT 'EU',
  p_strategy TEXT DEFAULT 'lowest_cost'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_corridor RECORD;
  v_alternatives INTEGER;
  v_fee NUMERIC;
  v_routing_hash TEXT;
BEGIN
  SELECT * INTO v_corridor FROM liquidity_corridors
  WHERE source_currency = p_source_currency AND target_currency = p_target_currency
    AND source_region = p_source_region AND target_region = p_target_region
    AND status = 'active'
    AND (max_daily_volume = 0 OR current_daily_volume + p_amount <= max_daily_volume)
  ORDER BY CASE p_strategy
    WHEN 'lowest_cost' THEN estimated_total_cost_bps
    WHEN 'fastest' THEN avg_settlement_time_ms
    ELSE estimated_total_cost_bps END ASC
  LIMIT 1;

  IF v_corridor IS NULL THEN
    RAISE EXCEPTION 'No available corridor for % → %', p_source_currency, p_target_currency;
  END IF;

  SELECT COUNT(*) INTO v_alternatives FROM liquidity_corridors
  WHERE source_currency = p_source_currency AND target_currency = p_target_currency AND status = 'active';

  v_fee := ROUND(p_amount * (v_corridor.estimated_total_cost_bps / 10000.0), 2);
  v_routing_hash := encode(sha256((p_transaction_id::TEXT || '|' || v_corridor.id::TEXT || '|' || p_amount::TEXT || '|' || now()::TEXT)::BYTEA), 'hex');

  INSERT INTO corridor_routing_log (transaction_id, corridor_id, amount, source_currency, target_currency, total_fee, routing_strategy, alternative_corridors_evaluated, routing_hash)
  VALUES (p_transaction_id, v_corridor.id, p_amount, p_source_currency, p_target_currency, v_fee, p_strategy, v_alternatives, v_routing_hash);

  UPDATE liquidity_corridors SET current_daily_volume = current_daily_volume + p_amount, updated_at = now() WHERE id = v_corridor.id;

  RETURN jsonb_build_object(
    'corridor_id', v_corridor.id, 'corridor_name', v_corridor.corridor_name,
    'fee_bps', v_corridor.estimated_total_cost_bps, 'fee_amount', v_fee,
    'estimated_time_ms', v_corridor.avg_settlement_time_ms,
    'alternatives_available', v_alternatives - 1, 'routing_hash', v_routing_hash
  );
END;
$$;

-- RPC: Update network backpressure
CREATE OR REPLACE FUNCTION public.update_network_backpressure(
  p_region TEXT,
  p_queue_depth INTEGER,
  p_throughput_tps NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_state RECORD;
  v_new_level TEXT;
  v_new_admission NUMERIC;
  v_new_throttle NUMERIC;
BEGIN
  SELECT * INTO v_state FROM network_backpressure_state WHERE region = p_region;
  IF v_state IS NULL THEN RAISE EXCEPTION 'Unknown region: %', p_region; END IF;

  v_new_level := CASE
    WHEN p_queue_depth >= v_state.max_queue_capacity * 0.95 THEN 'circuit_break'
    WHEN p_queue_depth >= v_state.max_queue_capacity * 0.80 THEN 'critical'
    WHEN p_queue_depth >= v_state.max_queue_capacity * 0.60 THEN 'high'
    WHEN p_queue_depth >= v_state.max_queue_capacity * 0.40 THEN 'elevated'
    ELSE 'normal' END;

  v_new_admission := CASE v_new_level WHEN 'circuit_break' THEN 0 WHEN 'critical' THEN 25 WHEN 'high' THEN 50 WHEN 'elevated' THEN 75 ELSE 100 END;
  v_new_throttle := CASE v_new_level WHEN 'circuit_break' THEN 0.1 WHEN 'critical' THEN 0.3 WHEN 'high' THEN 0.5 WHEN 'elevated' THEN 0.75 ELSE 1.0 END;

  UPDATE network_backpressure_state
  SET congestion_level = v_new_level, current_queue_depth = p_queue_depth, throughput_tps = p_throughput_tps,
      admission_rate_pct = LEAST(v_new_admission, 100 - (active_locks * 20)), epoch_throttle_factor = v_new_throttle,
      consecutive_congestion_epochs = CASE WHEN v_new_level IN ('high','critical','circuit_break') THEN consecutive_congestion_epochs + 1 ELSE 0 END,
      last_congestion_event_at = CASE WHEN v_new_level != 'normal' THEN now() ELSE last_congestion_event_at END,
      updated_at = now()
  WHERE region = p_region;

  RETURN jsonb_build_object(
    'region', p_region, 'congestion_level', v_new_level,
    'admission_rate_pct', LEAST(v_new_admission, 100 - (v_state.active_locks * 20)),
    'epoch_throttle_factor', v_new_throttle,
    'queue_depth', p_queue_depth,
    'capacity_pct', ROUND((p_queue_depth::NUMERIC / v_state.max_queue_capacity) * 100, 2)
  );
END;
$$;
