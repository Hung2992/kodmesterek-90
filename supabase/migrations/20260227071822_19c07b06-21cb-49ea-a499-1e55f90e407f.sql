
-- ⭐ 1. Settlement Liquidity Reservation Layer
CREATE TABLE IF NOT EXISTS public.settlement_liquidity_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid NOT NULL,
  epoch_id uuid NOT NULL REFERENCES settlement_epochs(id),
  reserved_amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'HUF',
  reservation_hash text NOT NULL,
  status text NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved','committed','released','failed')),
  reserved_at timestamptz NOT NULL DEFAULT now(),
  committed_at timestamptz,
  released_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE public.settlement_liquidity_reservations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reservations read by authenticated" ON public.settlement_liquidity_reservations
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Reservations insert by authenticated" ON public.settlement_liquidity_reservations
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Reservations no delete" ON public.settlement_liquidity_reservations
  FOR DELETE USING (false);

CREATE INDEX IF NOT EXISTS idx_liq_res_epoch ON public.settlement_liquidity_reservations (epoch_id);
CREATE INDEX IF NOT EXISTS idx_liq_res_status ON public.settlement_liquidity_reservations (status);

-- Immutability for committed reservations
CREATE OR REPLACE FUNCTION public.prevent_committed_reservation_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.status IN ('committed', 'released') THEN
    RAISE EXCEPTION 'Committed/released reservations are immutable';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_committed_reservation
  BEFORE UPDATE ON public.settlement_liquidity_reservations
  FOR EACH ROW EXECUTE FUNCTION prevent_committed_reservation_mutation();

-- Reserve liquidity RPC
CREATE OR REPLACE FUNCTION public.reserve_settlement_liquidity(
  p_participant_id uuid,
  p_epoch_id uuid,
  p_amount numeric,
  p_currency text DEFAULT 'HUF'
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_hash text;
BEGIN
  v_hash := encode(digest(
    p_participant_id::text || '|' || p_epoch_id::text || '|' ||
    p_amount::text || '|' || p_currency || '|' || now()::text,
    'sha256'
  ), 'hex');

  INSERT INTO settlement_liquidity_reservations (
    participant_id, epoch_id, reserved_amount, currency, reservation_hash
  ) VALUES (p_participant_id, p_epoch_id, p_amount, p_currency, v_hash)
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

-- Commit all reservations for an epoch (pre-settlement validation)
CREATE OR REPLACE FUNCTION public.commit_epoch_liquidity(p_epoch_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pending integer;
BEGIN
  SELECT COUNT(*) INTO v_pending
  FROM settlement_liquidity_reservations
  WHERE epoch_id = p_epoch_id AND status = 'reserved';

  IF v_pending = 0 THEN
    RAISE EXCEPTION 'No pending reservations for epoch %', p_epoch_id;
  END IF;

  UPDATE settlement_liquidity_reservations
  SET status = 'committed', committed_at = now()
  WHERE epoch_id = p_epoch_id AND status = 'reserved';

  RETURN true;
END;
$$;

-- ⭐ 2. Enhanced finalize_settlement_epoch with liquidity check
CREATE OR REPLACE FUNCTION public.finalize_settlement_epoch(p_epoch_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_epoch record;
  v_prev_hash text;
  v_root_hash text;
  v_totals record;
  v_uncommitted integer;
BEGIN
  SELECT * INTO v_epoch FROM settlement_epochs WHERE id = p_epoch_id AND status = 'closing';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Epoch % not found or not in closing status', p_epoch_id;
  END IF;

  -- Verify all liquidity reservations committed
  SELECT COUNT(*) INTO v_uncommitted
  FROM settlement_liquidity_reservations
  WHERE epoch_id = p_epoch_id AND status = 'reserved';
  IF v_uncommitted > 0 THEN
    RAISE EXCEPTION 'Epoch % has % uncommitted liquidity reservations', p_epoch_id, v_uncommitted;
  END IF;

  SELECT COUNT(*), COALESCE(SUM(j.total_amount), 0)
  INTO v_totals
  FROM ledger_finality_seal s
  JOIN journal_entries j ON j.id = s.journal_entry_id
  WHERE s.finalized_at BETWEEN v_epoch.epoch_start AND v_epoch.epoch_end;

  SELECT root_hash INTO v_prev_hash
  FROM settlement_epochs
  WHERE epoch_number = v_epoch.epoch_number - 1 AND status = 'finalized';

  v_root_hash := encode(digest(
    COALESCE(v_prev_hash, 'GENESIS_EPOCH') || '|' ||
    v_epoch.epoch_number::text || '|' ||
    v_totals.count::text || '|' ||
    v_totals.sum::text || '|' ||
    now()::text,
    'sha256'
  ), 'hex');

  UPDATE settlement_epochs SET
    status = 'finalized',
    root_hash = v_root_hash,
    previous_epoch_hash = v_prev_hash,
    total_entries = v_totals.count,
    finalized_at = now(),
    finalized_by = auth.uid()
  WHERE id = p_epoch_id;

  RETURN v_root_hash;
END;
$$;
