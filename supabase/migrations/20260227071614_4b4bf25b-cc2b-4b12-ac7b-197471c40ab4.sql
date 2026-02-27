
-- ⭐ 1. Settlement Validator Governance Layer
CREATE TABLE IF NOT EXISTS public.settlement_validators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  validator_name text NOT NULL,
  validator_role text NOT NULL DEFAULT 'approver',
  user_id uuid NOT NULL,
  public_key_hash text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.settlement_validators ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Validators read by authenticated" ON public.settlement_validators
  FOR SELECT TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.settlement_validator_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  epoch_id uuid NOT NULL REFERENCES settlement_epochs(id),
  validator_id uuid NOT NULL REFERENCES settlement_validators(id),
  signature_hash text NOT NULL,
  signed_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb,
  CONSTRAINT uq_epoch_validator UNIQUE (epoch_id, validator_id)
);

ALTER TABLE public.settlement_validator_signatures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signatures read by authenticated" ON public.settlement_validator_signatures
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signatures insert by authenticated" ON public.settlement_validator_signatures
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Signatures no update" ON public.settlement_validator_signatures
  FOR UPDATE USING (false) WITH CHECK (false);
CREATE POLICY "Signatures no delete" ON public.settlement_validator_signatures
  FOR DELETE USING (false);

-- Immutability
CREATE TRIGGER trg_prevent_sig_update
  BEFORE UPDATE ON public.settlement_validator_signatures
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();
CREATE TRIGGER trg_prevent_sig_delete
  BEFORE DELETE ON public.settlement_validator_signatures
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();

-- Quorum check + finalize with validator consensus
CREATE OR REPLACE FUNCTION public.sign_settlement_epoch(
  p_epoch_id uuid,
  p_validator_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_epoch record;
  v_sig_hash text;
  v_sig_count integer;
  v_validator_count integer;
  v_quorum_threshold numeric := 0.67;
BEGIN
  SELECT * INTO v_epoch FROM settlement_epochs WHERE id = p_epoch_id AND status IN ('closing', 'closed');
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Epoch % not signable', p_epoch_id;
  END IF;

  v_sig_hash := encode(digest(
    p_epoch_id::text || '|' || p_validator_id::text || '|' || now()::text,
    'sha256'
  ), 'hex');

  INSERT INTO settlement_validator_signatures (epoch_id, validator_id, signature_hash)
  VALUES (p_epoch_id, p_validator_id, v_sig_hash);

  SELECT COUNT(*) INTO v_sig_count FROM settlement_validator_signatures WHERE epoch_id = p_epoch_id;
  SELECT COUNT(*) INTO v_validator_count FROM settlement_validators WHERE is_active = true;

  RETURN (v_sig_count::numeric / NULLIF(v_validator_count, 0)) >= v_quorum_threshold;
END;
$$;

-- ⭐ 2. Checkpoint-based chain verification (scalable)
CREATE TABLE IF NOT EXISTS public.finality_chain_checkpoints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checkpoint_seal_id uuid NOT NULL REFERENCES ledger_finality_seal(id),
  checkpoint_hash text NOT NULL,
  seals_verified bigint NOT NULL,
  verified_at timestamptz NOT NULL DEFAULT now(),
  verified_by uuid DEFAULT auth.uid()
);

ALTER TABLE public.finality_chain_checkpoints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Checkpoints read by authenticated" ON public.finality_chain_checkpoints
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Checkpoints insert by authenticated" ON public.finality_chain_checkpoints
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Checkpoints no update" ON public.finality_chain_checkpoints
  FOR UPDATE USING (false) WITH CHECK (false);
CREATE POLICY "Checkpoints no delete" ON public.finality_chain_checkpoints
  FOR DELETE USING (false);

-- Scalable verification: verify only from last checkpoint
CREATE OR REPLACE FUNCTION public.verify_finality_chain_from_checkpoint()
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
  v_checkpoint record;
  v_start_hash text := NULL;
  v_start_at timestamptz := NULL;
  v_seal record;
  v_prev_hash text;
  v_count bigint := 0;
BEGIN
  SELECT c.*, s.finalized_at INTO v_checkpoint
  FROM finality_chain_checkpoints c
  JOIN ledger_finality_seal s ON s.id = c.checkpoint_seal_id
  ORDER BY c.verified_at DESC LIMIT 1;

  IF FOUND THEN
    v_prev_hash := v_checkpoint.checkpoint_hash;
    v_start_at := v_checkpoint.verified_at;
  END IF;

  FOR v_seal IN
    SELECT s.*
    FROM ledger_finality_seal s
    WHERE (v_start_at IS NULL OR s.finalized_at > v_start_at)
    ORDER BY s.finalized_at ASC, s.id ASC
  LOOP
    v_count := v_count + 1;
    IF v_prev_hash IS DISTINCT FROM v_seal.previous_finality_hash THEN
      RETURN QUERY SELECT v_count, false, v_seal.id, v_seal.finalized_at,
        'Chain broken at seal ' || v_seal.id::text;
      RETURN;
    END IF;
    v_prev_hash := v_seal.finality_hash;
  END LOOP;

  RETURN QUERY SELECT v_count, true, NULL::uuid, NULL::timestamptz,
    'Verified ' || v_count || ' seals from checkpoint';
END;
$$;

-- ⭐ 3. Execution Layer Decoupling: transaction_executions
CREATE TABLE IF NOT EXISTS public.transaction_executions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_type text NOT NULL,
  source_id uuid,
  source_table text,
  journal_entry_id uuid REFERENCES journal_entries(id),
  seal_id uuid REFERENCES ledger_finality_seal(id),
  epoch_id uuid REFERENCES settlement_epochs(id),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','ledger_posted','sealed','settled','failed')),
  amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'HUF',
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE public.transaction_executions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Executions read by authenticated" ON public.transaction_executions
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Executions insert by authenticated" ON public.transaction_executions
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_tx_exec_status ON public.transaction_executions (status);
CREATE INDEX IF NOT EXISTS idx_tx_exec_created_desc ON public.transaction_executions (created_at DESC);
