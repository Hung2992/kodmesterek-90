
-- ⭐ 1. Participant Net Obligation Netting Layer
CREATE TABLE IF NOT EXISTS public.settlement_net_positions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid NOT NULL,
  epoch_id uuid NOT NULL REFERENCES settlement_epochs(id),
  gross_debit numeric NOT NULL DEFAULT 0,
  gross_credit numeric NOT NULL DEFAULT 0,
  net_position numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'HUF',
  net_exposure_hash text NOT NULL,
  calculated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_net_pos_participant_epoch UNIQUE (participant_id, epoch_id)
);

ALTER TABLE public.settlement_net_positions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Net positions read by authenticated" ON public.settlement_net_positions
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Net positions insert by authenticated" ON public.settlement_net_positions
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Net positions no update" ON public.settlement_net_positions
  FOR UPDATE USING (false) WITH CHECK (false);
CREATE POLICY "Net positions no delete" ON public.settlement_net_positions
  FOR DELETE USING (false);

CREATE TRIGGER trg_prevent_net_pos_update
  BEFORE UPDATE ON public.settlement_net_positions
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();
CREATE TRIGGER trg_prevent_net_pos_delete
  BEFORE DELETE ON public.settlement_net_positions
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();

-- Calculate net positions for an epoch
CREATE OR REPLACE FUNCTION public.calculate_epoch_net_positions(p_epoch_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_epoch record;
  v_count integer := 0;
  v_participant record;
  v_hash text;
BEGIN
  SELECT * INTO v_epoch FROM settlement_epochs WHERE id = p_epoch_id AND status IN ('open', 'closing');
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Epoch % not calculable', p_epoch_id;
  END IF;

  FOR v_participant IN
    SELECT participant_id,
      COALESCE(SUM(reserved_amount), 0) AS gross_obligation
    FROM settlement_liquidity_reservations
    WHERE epoch_id = p_epoch_id AND status IN ('reserved', 'committed')
    GROUP BY participant_id
  LOOP
    v_hash := encode(digest(
      v_participant.participant_id::text || '|' || p_epoch_id::text || '|' ||
      v_participant.gross_obligation::text || '|' || now()::text,
      'sha256'
    ), 'hex');

    INSERT INTO settlement_net_positions (
      participant_id, epoch_id, gross_debit, gross_credit, net_position, net_exposure_hash
    ) VALUES (
      v_participant.participant_id, p_epoch_id,
      v_participant.gross_obligation, 0,
      -v_participant.gross_obligation, v_hash
    )
    ON CONFLICT (participant_id, epoch_id) DO NOTHING;

    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;

-- ⭐ 2. Epoch Finality Proof Registry
CREATE TABLE IF NOT EXISTS public.epoch_finality_proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  epoch_id uuid NOT NULL REFERENCES settlement_epochs(id),
  validator_set_hash text NOT NULL,
  merkle_root_transactions text,
  settlement_root_signature text NOT NULL,
  net_positions_hash text,
  total_participants integer NOT NULL DEFAULT 0,
  total_net_exposure numeric NOT NULL DEFAULT 0,
  proof_generated_at timestamptz NOT NULL DEFAULT now(),
  proof_generated_by uuid DEFAULT auth.uid(),
  CONSTRAINT uq_epoch_finality_proof UNIQUE (epoch_id)
);

ALTER TABLE public.epoch_finality_proofs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Proofs read by authenticated" ON public.epoch_finality_proofs
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Proofs insert by authenticated" ON public.epoch_finality_proofs
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Proofs no update" ON public.epoch_finality_proofs
  FOR UPDATE USING (false) WITH CHECK (false);
CREATE POLICY "Proofs no delete" ON public.epoch_finality_proofs
  FOR DELETE USING (false);

CREATE TRIGGER trg_prevent_proof_update
  BEFORE UPDATE ON public.epoch_finality_proofs
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();
CREATE TRIGGER trg_prevent_proof_delete
  BEFORE DELETE ON public.epoch_finality_proofs
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();

-- Generate finality proof for a finalized epoch
CREATE OR REPLACE FUNCTION public.generate_epoch_finality_proof(p_epoch_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_epoch record;
  v_proof_id uuid;
  v_validator_set_hash text;
  v_net_hash text;
  v_settlement_sig text;
  v_participants integer;
  v_exposure numeric;
BEGIN
  SELECT * INTO v_epoch FROM settlement_epochs WHERE id = p_epoch_id AND status = 'finalized';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Epoch % must be finalized', p_epoch_id;
  END IF;

  IF EXISTS (SELECT 1 FROM epoch_finality_proofs WHERE epoch_id = p_epoch_id) THEN
    RAISE EXCEPTION 'Proof already exists for epoch %', p_epoch_id;
  END IF;

  -- Hash all validator signatures for this epoch
  SELECT encode(digest(string_agg(signature_hash, '|' ORDER BY signed_at), 'sha256'), 'hex')
  INTO v_validator_set_hash
  FROM settlement_validator_signatures WHERE epoch_id = p_epoch_id;

  -- Hash net positions
  SELECT COUNT(*), COALESCE(SUM(ABS(net_position)), 0),
    encode(digest(string_agg(net_exposure_hash, '|' ORDER BY participant_id), 'sha256'), 'hex')
  INTO v_participants, v_exposure, v_net_hash
  FROM settlement_net_positions WHERE epoch_id = p_epoch_id;

  -- Settlement root signature
  v_settlement_sig := encode(digest(
    COALESCE(v_epoch.root_hash, '') || '|' ||
    COALESCE(v_validator_set_hash, '') || '|' ||
    COALESCE(v_net_hash, '') || '|' ||
    now()::text,
    'sha256'
  ), 'hex');

  INSERT INTO epoch_finality_proofs (
    epoch_id, validator_set_hash, settlement_root_signature,
    net_positions_hash, total_participants, total_net_exposure
  ) VALUES (
    p_epoch_id, COALESCE(v_validator_set_hash, 'NO_VALIDATORS'),
    v_settlement_sig, v_net_hash, v_participants, v_exposure
  ) RETURNING id INTO v_proof_id;

  RETURN v_proof_id;
END;
$$;

-- ⭐ 3. Composite index for liquidity reservation scalability
CREATE INDEX IF NOT EXISTS idx_liq_res_participant_epoch_status
  ON public.settlement_liquidity_reservations (participant_id, epoch_id, status);
