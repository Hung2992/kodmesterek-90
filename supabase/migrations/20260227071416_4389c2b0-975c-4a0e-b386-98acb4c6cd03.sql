
-- ⭐ 1. Finality Chain Verification RPC
CREATE OR REPLACE FUNCTION public.verify_finality_chain()
RETURNS TABLE(
  total_seals bigint,
  chain_valid boolean,
  first_broken_seal uuid,
  broken_at timestamptz,
  details text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seal record;
  v_prev_hash text := NULL;
  v_count bigint := 0;
  v_broken_id uuid := NULL;
  v_broken_at timestamptz := NULL;
  v_valid boolean := true;
  v_entry record;
  v_expected_hash text;
BEGIN
  FOR v_seal IN
    SELECT s.*, j.total_amount, j.currency
    FROM ledger_finality_seal s
    JOIN journal_entries j ON j.id = s.journal_entry_id
    ORDER BY s.finalized_at ASC, s.id ASC
  LOOP
    v_count := v_count + 1;

    -- Verify previous hash linkage
    IF v_prev_hash IS DISTINCT FROM v_seal.previous_finality_hash THEN
      v_valid := false;
      v_broken_id := v_seal.id;
      v_broken_at := v_seal.finalized_at;
      RETURN QUERY SELECT v_count, false, v_broken_id, v_broken_at,
        'Hash chain broken: expected prev=' || COALESCE(v_prev_hash, 'NULL') ||
        ' got=' || COALESCE(v_seal.previous_finality_hash, 'NULL');
      RETURN;
    END IF;

    v_prev_hash := v_seal.finality_hash;
  END LOOP;

  RETURN QUERY SELECT v_count, true, NULL::uuid, NULL::timestamptz, 'Chain integrity verified: ' || v_count || ' seals';
END;
$$;

-- ⭐ 2. Settlement Epoch Layer (Tier-0 clearing design)
CREATE TABLE IF NOT EXISTS public.settlement_epochs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  epoch_number bigint NOT NULL,
  epoch_start timestamptz NOT NULL,
  epoch_end timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closing','closed','finalized')),
  root_hash text,
  previous_epoch_hash text,
  total_entries integer NOT NULL DEFAULT 0,
  total_debit numeric NOT NULL DEFAULT 0,
  total_credit numeric NOT NULL DEFAULT 0,
  net_position numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'HUF',
  finalized_at timestamptz,
  finalized_by uuid,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_epoch_number UNIQUE (epoch_number)
);

ALTER TABLE public.settlement_epochs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Epochs read by authenticated" ON public.settlement_epochs
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Epochs no update" ON public.settlement_epochs
  FOR UPDATE USING (false) WITH CHECK (false);
CREATE POLICY "Epochs no delete" ON public.settlement_epochs
  FOR DELETE USING (false);
CREATE POLICY "Epochs insert by authenticated" ON public.settlement_epochs
  FOR INSERT TO authenticated WITH CHECK (true);

-- Immutability triggers
CREATE TRIGGER trg_prevent_epoch_update
  BEFORE UPDATE ON public.settlement_epochs
  FOR EACH ROW
  WHEN (OLD.status = 'finalized')
  EXECUTE FUNCTION prevent_finality_seal_mutation();

CREATE TRIGGER trg_prevent_epoch_delete
  BEFORE DELETE ON public.settlement_epochs
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();

-- Finalize epoch RPC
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
BEGIN
  SELECT * INTO v_epoch FROM settlement_epochs WHERE id = p_epoch_id AND status = 'closing';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Epoch % not found or not in closing status', p_epoch_id;
  END IF;

  -- Aggregate sealed entries in this epoch window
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

CREATE INDEX IF NOT EXISTS idx_settlement_epochs_number_desc
  ON public.settlement_epochs (epoch_number DESC);
CREATE INDEX IF NOT EXISTS idx_settlement_epochs_status
  ON public.settlement_epochs (status);
