
-- Fix governance_proposals columns (already partially created)
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS voting_starts_at TIMESTAMPTZ;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS voting_ends_at TIMESTAMPTZ;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS quorum_threshold NUMERIC NOT NULL DEFAULT 0.67;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS approval_threshold NUMERIC NOT NULL DEFAULT 0.51;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS total_votes_for NUMERIC NOT NULL DEFAULT 0;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS total_votes_against NUMERIC NOT NULL DEFAULT 0;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS total_vote_weight NUMERIC NOT NULL DEFAULT 0;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS execution_result JSONB;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS executed_at TIMESTAMPTZ;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS executed_by TEXT;
ALTER TABLE public.governance_proposals ADD COLUMN IF NOT EXISTS proposal_hash TEXT;

CREATE INDEX IF NOT EXISTS idx_gov_proposals_status ON public.governance_proposals(status, voting_ends_at);

DROP TRIGGER IF EXISTS hash_governance_proposal ON public.governance_proposals;
CREATE OR REPLACE FUNCTION public.generate_governance_proposal_hash()
RETURNS TRIGGER AS $$
BEGIN
  NEW.proposal_hash := encode(sha256(
    (COALESCE(NEW.proposal_type, '') || '|' || COALESCE(NEW.title, '') || '|' ||
     COALESCE(NEW.proposed_by, '') || '|' || COALESCE(NEW.proposed_changes::text, '') || '|' ||
     COALESCE(NEW.created_at::text, ''))::bytea
  ), 'hex');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;
CREATE TRIGGER hash_governance_proposal BEFORE INSERT ON public.governance_proposals
  FOR EACH ROW EXECUTE FUNCTION public.generate_governance_proposal_hash();

-- Governance votes
CREATE TABLE IF NOT EXISTS public.governance_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.governance_proposals(id),
  voter_id TEXT NOT NULL,
  vote_direction TEXT NOT NULL CHECK (vote_direction IN ('for', 'against', 'abstain')),
  vote_weight NUMERIC NOT NULL DEFAULT 1,
  vote_reason TEXT,
  vote_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(proposal_id, voter_id)
);
ALTER TABLE public.governance_votes ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'governance_votes' AND policyname = 'Service role full access on governance_votes') THEN
    CREATE POLICY "Service role full access on governance_votes" ON public.governance_votes FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;

DROP TRIGGER IF EXISTS immutable_governance_votes ON public.governance_votes;
CREATE TRIGGER immutable_governance_votes BEFORE UPDATE OR DELETE ON public.governance_votes
  FOR EACH ROW EXECUTE FUNCTION public.prevent_modification();

-- Emergency halt events
CREATE TABLE IF NOT EXISTS public.emergency_halt_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  halt_type TEXT NOT NULL CHECK (halt_type IN ('full_halt', 'settlement_halt', 'reservation_halt', 'region_halt')),
  reason TEXT NOT NULL,
  initiated_by TEXT NOT NULL,
  affected_regions TEXT[],
  governance_proposal_id UUID REFERENCES public.governance_proposals(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  lifted_at TIMESTAMPTZ, lifted_by TEXT, lift_reason TEXT,
  halt_hash TEXT, metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.emergency_halt_events ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'emergency_halt_events' AND policyname = 'Service role full access on emergency_halt_events') THEN
    CREATE POLICY "Service role full access on emergency_halt_events" ON public.emergency_halt_events FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_emergency_halt_active ON public.emergency_halt_events(is_active) WHERE is_active = true;

DROP TRIGGER IF EXISTS hash_emergency_halt ON public.emergency_halt_events;
CREATE OR REPLACE FUNCTION public.generate_halt_hash()
RETURNS TRIGGER AS $$
BEGIN
  NEW.halt_hash := encode(sha256(
    (COALESCE(NEW.halt_type, '') || '|' || COALESCE(NEW.reason, '') || '|' ||
     COALESCE(NEW.initiated_by, '') || '|' || COALESCE(NEW.created_at::text, ''))::bytea
  ), 'hex');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;
CREATE TRIGGER hash_emergency_halt BEFORE INSERT ON public.emergency_halt_events
  FOR EACH ROW EXECUTE FUNCTION public.generate_halt_hash();

-- RPCs
CREATE OR REPLACE FUNCTION public.cast_governance_vote(
  p_proposal_id UUID, p_voter_id TEXT, p_direction TEXT, p_reason TEXT DEFAULT NULL
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_proposal RECORD; v_weight NUMERIC := 1;
BEGIN
  SELECT * INTO v_proposal FROM governance_proposals WHERE id = p_proposal_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('success', false, 'reason', 'Not found'); END IF;
  IF v_proposal.status != 'voting' THEN RETURN jsonb_build_object('success', false, 'reason', 'Not voting'); END IF;
  IF v_proposal.voting_ends_at IS NOT NULL AND now() > v_proposal.voting_ends_at THEN
    RETURN jsonb_build_object('success', false, 'reason', 'Ended'); END IF;
  SELECT stake_weight INTO v_weight FROM settlement_validators WHERE validator_id = p_voter_id AND is_active = true;
  IF NOT FOUND THEN v_weight := 1; END IF;
  INSERT INTO governance_votes (proposal_id, voter_id, vote_direction, vote_weight, vote_reason, vote_hash)
  VALUES (p_proposal_id, p_voter_id, p_direction, v_weight, p_reason,
    encode(sha256((p_proposal_id::text||'|'||p_voter_id||'|'||p_direction||'|'||now()::text)::bytea),'hex'));
  IF p_direction = 'for' THEN
    UPDATE governance_proposals SET total_votes_for = total_votes_for + v_weight, total_vote_weight = total_vote_weight + v_weight, updated_at = now() WHERE id = p_proposal_id;
  ELSIF p_direction = 'against' THEN
    UPDATE governance_proposals SET total_votes_against = total_votes_against + v_weight, total_vote_weight = total_vote_weight + v_weight, updated_at = now() WHERE id = p_proposal_id;
  ELSE
    UPDATE governance_proposals SET total_vote_weight = total_vote_weight + v_weight, updated_at = now() WHERE id = p_proposal_id;
  END IF;
  RETURN jsonb_build_object('success', true, 'vote_weight', v_weight);
END; $$;

CREATE OR REPLACE FUNCTION public.initiate_emergency_halt(
  p_halt_type TEXT, p_reason TEXT, p_initiated_by TEXT, p_affected_regions TEXT[] DEFAULT NULL
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_halt_id UUID;
BEGIN
  INSERT INTO emergency_halt_events (halt_type, reason, initiated_by, affected_regions)
  VALUES (p_halt_type, p_reason, p_initiated_by, p_affected_regions) RETURNING id INTO v_halt_id;
  IF p_halt_type = 'region_halt' AND p_affected_regions IS NOT NULL THEN
    UPDATE settlement_queue_regions SET is_active = false, updated_at = now() WHERE region_code = ANY(p_affected_regions);
  END IF;
  IF p_halt_type IN ('full_halt', 'settlement_halt') THEN
    UPDATE participant_exposure_limits SET is_frozen = true, frozen_at = now(),
      frozen_reason = 'Emergency halt: ' || p_reason WHERE is_frozen = false;
  END IF;
  RETURN jsonb_build_object('halt_id', v_halt_id, 'type', p_halt_type, 'active', true);
END; $$;

CREATE OR REPLACE FUNCTION public.execute_reserve_movement(
  p_account_type TEXT, p_currency TEXT, p_movement_type TEXT, p_amount NUMERIC,
  p_initiated_by TEXT DEFAULT NULL, p_reference_type TEXT DEFAULT NULL, p_reference_id TEXT DEFAULT NULL
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_account RECORD; v_new_balance NUMERIC;
BEGIN
  SELECT * INTO v_account FROM central_reserve_accounts
  WHERE account_type = p_account_type AND currency = p_currency FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO central_reserve_accounts (account_type, currency, total_balance)
    VALUES (p_account_type, p_currency, 0) RETURNING * INTO v_account;
  END IF;
  IF p_movement_type IN ('withdrawal', 'guarantee_utilization', 'emergency_drawdown') THEN
    v_new_balance := v_account.total_balance - p_amount;
    IF v_new_balance < 0 THEN RETURN jsonb_build_object('success', false, 'reason', 'Insufficient balance'); END IF;
  ELSE v_new_balance := v_account.total_balance + p_amount; END IF;
  INSERT INTO reserve_movements (account_id, movement_type, amount, balance_before, balance_after, reference_type, reference_id, initiated_by)
  VALUES (v_account.id, p_movement_type, p_amount, v_account.total_balance, v_new_balance, p_reference_type, p_reference_id, p_initiated_by);
  UPDATE central_reserve_accounts SET total_balance = v_new_balance, updated_at = now() WHERE id = v_account.id;
  RETURN jsonb_build_object('success', true, 'balance_before', v_account.total_balance, 'balance_after', v_new_balance);
END; $$;
