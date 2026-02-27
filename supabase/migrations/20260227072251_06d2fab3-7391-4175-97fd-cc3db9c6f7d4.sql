
-- ⭐ 1. Settlement Contingency Resolution Layer
CREATE TABLE IF NOT EXISTS public.settlement_failure_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  epoch_id uuid NOT NULL REFERENCES settlement_epochs(id),
  participant_id uuid,
  failure_type text NOT NULL CHECK (failure_type IN ('liquidity_shortfall','validation_failure','timeout','participant_default','system_error')),
  severity text NOT NULL DEFAULT 'high' CHECK (severity IN ('low','medium','high','critical')),
  failure_hash text NOT NULL,
  resolution_status text NOT NULL DEFAULT 'open' CHECK (resolution_status IN ('open','investigating','resolved','escalated')),
  resolution_notes text,
  resolved_at timestamptz,
  resolved_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE public.settlement_failure_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Failures read by authenticated" ON public.settlement_failure_events
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Failures insert by authenticated" ON public.settlement_failure_events
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.contingency_settlement_epochs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  original_epoch_id uuid NOT NULL REFERENCES settlement_epochs(id),
  contingency_epoch_id uuid NOT NULL REFERENCES settlement_epochs(id),
  contingency_type text NOT NULL CHECK (contingency_type IN ('partial_settlement','rollback','rescheduled','manual_intervention')),
  excluded_participants uuid[] DEFAULT '{}',
  original_root_hash text,
  contingency_reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid DEFAULT auth.uid()
);

ALTER TABLE public.contingency_settlement_epochs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Contingency read by authenticated" ON public.contingency_settlement_epochs
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Contingency insert by authenticated" ON public.contingency_settlement_epochs
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Contingency no update" ON public.contingency_settlement_epochs
  FOR UPDATE USING (false) WITH CHECK (false);
CREATE POLICY "Contingency no delete" ON public.contingency_settlement_epochs
  FOR DELETE USING (false);

CREATE TRIGGER trg_prevent_contingency_update
  BEFORE UPDATE ON public.contingency_settlement_epochs
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();
CREATE TRIGGER trg_prevent_contingency_delete
  BEFORE DELETE ON public.contingency_settlement_epochs
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();

-- ⭐ 2. Validator Governance Economics
ALTER TABLE public.settlement_validators
  ADD COLUMN IF NOT EXISTS stake_weight numeric NOT NULL DEFAULT 1.0,
  ADD COLUMN IF NOT EXISTS reputation_score numeric NOT NULL DEFAULT 100.0,
  ADD COLUMN IF NOT EXISTS total_epochs_signed integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_penalties integer NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.validator_penalty_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  validator_id uuid NOT NULL REFERENCES settlement_validators(id),
  epoch_id uuid REFERENCES settlement_epochs(id),
  penalty_type text NOT NULL CHECK (penalty_type IN ('missed_signature','late_signature','invalid_signature','downtime','misconduct')),
  penalty_amount numeric NOT NULL DEFAULT 0,
  reputation_impact numeric NOT NULL DEFAULT -5.0,
  penalty_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE public.validator_penalty_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Penalties read by authenticated" ON public.validator_penalty_events
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Penalties insert by authenticated" ON public.validator_penalty_events
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Penalties no update" ON public.validator_penalty_events
  FOR UPDATE USING (false) WITH CHECK (false);
CREATE POLICY "Penalties no delete" ON public.validator_penalty_events
  FOR DELETE USING (false);

CREATE TRIGGER trg_prevent_penalty_update
  BEFORE UPDATE ON public.validator_penalty_events
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();
CREATE TRIGGER trg_prevent_penalty_delete
  BEFORE DELETE ON public.validator_penalty_events
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();

-- Weighted quorum sign function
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
  v_signed_weight numeric;
  v_total_weight numeric;
  v_quorum_threshold numeric := 0.67;
BEGIN
  SELECT * INTO v_epoch FROM settlement_epochs WHERE id = p_epoch_id AND status IN ('closing', 'closed');
  IF NOT FOUND THEN RAISE EXCEPTION 'Epoch % not signable', p_epoch_id; END IF;

  v_sig_hash := encode(digest(
    p_epoch_id::text || '|' || p_validator_id::text || '|' || now()::text, 'sha256'
  ), 'hex');

  INSERT INTO settlement_validator_signatures (epoch_id, validator_id, signature_hash)
  VALUES (p_epoch_id, p_validator_id, v_sig_hash);

  -- Update validator stats
  UPDATE settlement_validators SET total_epochs_signed = total_epochs_signed + 1
  WHERE id = p_validator_id;

  -- Weighted quorum check
  SELECT COALESCE(SUM(v.stake_weight), 0) INTO v_signed_weight
  FROM settlement_validator_signatures s
  JOIN settlement_validators v ON v.id = s.validator_id
  WHERE s.epoch_id = p_epoch_id AND v.is_active = true;

  SELECT COALESCE(SUM(stake_weight), 0) INTO v_total_weight
  FROM settlement_validators WHERE is_active = true;

  RETURN (v_signed_weight / NULLIF(v_total_weight, 0)) >= v_quorum_threshold;
END;
$$;

-- ⭐ 3. Set-based netting (replaces FOR LOOP)
CREATE OR REPLACE FUNCTION public.calculate_epoch_net_positions(p_epoch_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM settlement_epochs WHERE id = p_epoch_id AND status IN ('open', 'closing')) THEN
    RAISE EXCEPTION 'Epoch % not calculable', p_epoch_id;
  END IF;

  INSERT INTO settlement_net_positions (
    participant_id, epoch_id, gross_debit, gross_credit, net_position, net_exposure_hash
  )
  SELECT
    participant_id, p_epoch_id,
    COALESCE(SUM(reserved_amount), 0), 0,
    -COALESCE(SUM(reserved_amount), 0),
    encode(digest(
      participant_id::text || '|' || p_epoch_id::text || '|' ||
      COALESCE(SUM(reserved_amount), 0)::text || '|' || now()::text,
      'sha256'
    ), 'hex')
  FROM settlement_liquidity_reservations
  WHERE epoch_id = p_epoch_id AND status IN ('reserved', 'committed')
  GROUP BY participant_id
  ON CONFLICT (participant_id, epoch_id) DO NOTHING;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_failure_events_epoch ON public.settlement_failure_events (epoch_id);
CREATE INDEX IF NOT EXISTS idx_penalty_events_validator ON public.validator_penalty_events (validator_id);
CREATE INDEX IF NOT EXISTS idx_contingency_original ON public.contingency_settlement_epochs (original_epoch_id);
