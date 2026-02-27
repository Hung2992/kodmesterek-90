
-- =====================================================
-- TIER-1 DISTRIBUTED CONSENSUS SETTLEMENT LAYER
-- Phase 1: Financial Truth Layer
-- Hybrid Clearing House + Cryptographic Audit Model
-- =====================================================

-- 1. VALIDATOR NODE REGISTRY
-- Permissioned validator network with stake-weighted governance
CREATE TABLE IF NOT EXISTS public.validator_nodes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  node_name TEXT NOT NULL,
  node_type TEXT NOT NULL DEFAULT 'clearing_member' CHECK (node_type IN ('clearing_member', 'central_bank', 'liquidity_provider', 'audit_observer', 'regulatory_node')),
  organization_id UUID REFERENCES public.organizations(id),
  public_key TEXT NOT NULL UNIQUE,
  signing_algorithm TEXT NOT NULL DEFAULT 'Ed25519' CHECK (signing_algorithm IN ('Ed25519', 'ECDSA_secp256k1', 'RSA_4096')),
  stake_amount NUMERIC NOT NULL DEFAULT 0 CHECK (stake_amount >= 0),
  stake_currency TEXT NOT NULL DEFAULT 'EUR',
  voting_weight NUMERIC NOT NULL DEFAULT 1.0 CHECK (voting_weight > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended', 'revoked', 'decommissioned')),
  region TEXT NOT NULL DEFAULT 'EU' CHECK (region IN ('EU', 'US', 'APAC', 'MENA', 'LATAM', 'GLOBAL')),
  last_heartbeat_at TIMESTAMPTZ,
  uptime_pct NUMERIC DEFAULT 100.0 CHECK (uptime_pct >= 0 AND uptime_pct <= 100),
  total_validations BIGINT NOT NULL DEFAULT 0,
  total_faults BIGINT NOT NULL DEFAULT 0,
  fault_tolerance_score NUMERIC GENERATED ALWAYS AS (
    CASE WHEN total_validations = 0 THEN 100.0
    ELSE ROUND((1.0 - (total_faults::NUMERIC / GREATEST(total_validations, 1))) * 100, 4)
    END
  ) STORED,
  activation_at TIMESTAMPTZ,
  decommission_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.validator_nodes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "validator_nodes_service_role" ON public.validator_nodes FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_validator_nodes_status ON public.validator_nodes(status);
CREATE INDEX IF NOT EXISTS idx_validator_nodes_region ON public.validator_nodes(region);
CREATE INDEX IF NOT EXISTS idx_validator_nodes_type ON public.validator_nodes(node_type);

-- 2. SETTLEMENT EPOCH PROPOSALS
-- Epoch-based settlement batching with consensus requirements
CREATE TABLE IF NOT EXISTS public.settlement_epoch_proposals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  epoch_id UUID NOT NULL REFERENCES public.settlement_epochs(id),
  proposer_node_id UUID NOT NULL REFERENCES public.validator_nodes(id),
  proposal_type TEXT NOT NULL DEFAULT 'standard' CHECK (proposal_type IN ('standard', 'emergency', 'rebalance', 'contingency')),
  
  -- Settlement data
  transaction_count INTEGER NOT NULL DEFAULT 0,
  total_settlement_amount NUMERIC NOT NULL DEFAULT 0,
  settlement_currency TEXT NOT NULL DEFAULT 'EUR',
  
  -- Merkle proof
  merkle_root TEXT NOT NULL,
  merkle_tree_depth INTEGER NOT NULL DEFAULT 0,
  transaction_hashes TEXT[] NOT NULL DEFAULT '{}',
  
  -- Consensus tracking
  status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'voting', 'quorum_reached', 'finalized', 'rejected', 'expired', 'cancelled')),
  required_quorum_pct NUMERIC NOT NULL DEFAULT 66.67 CHECK (required_quorum_pct > 0 AND required_quorum_pct <= 100),
  current_approval_pct NUMERIC NOT NULL DEFAULT 0,
  voting_starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  voting_ends_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '5 minutes'),
  finalized_at TIMESTAMPTZ,
  
  -- Cryptographic proof
  proposal_hash TEXT,
  previous_proposal_hash TEXT,
  finality_signature TEXT,
  
  -- Metadata
  region TEXT NOT NULL DEFAULT 'EU',
  priority INTEGER NOT NULL DEFAULT 5 CHECK (priority BETWEEN 1 AND 10),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.settlement_epoch_proposals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settlement_epoch_proposals_service_role" ON public.settlement_epoch_proposals FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_sep_epoch ON public.settlement_epoch_proposals(epoch_id);
CREATE INDEX IF NOT EXISTS idx_sep_status ON public.settlement_epoch_proposals(status);
CREATE INDEX IF NOT EXISTS idx_sep_proposer ON public.settlement_epoch_proposals(proposer_node_id);

-- 3. VALIDATOR VOTES ON SETTLEMENT PROPOSALS
CREATE TABLE IF NOT EXISTS public.settlement_consensus_votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  proposal_id UUID NOT NULL REFERENCES public.settlement_epoch_proposals(id),
  validator_node_id UUID NOT NULL REFERENCES public.validator_nodes(id),
  vote TEXT NOT NULL CHECK (vote IN ('approve', 'reject', 'abstain')),
  voting_weight NUMERIC NOT NULL,
  stake_at_vote NUMERIC NOT NULL,
  
  -- Cryptographic signature
  vote_signature TEXT NOT NULL,
  vote_hash TEXT,
  
  -- Validation details
  validation_checks JSONB DEFAULT '{}',
  rejection_reason TEXT,
  
  -- Immutability
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE(proposal_id, validator_node_id)
);

ALTER TABLE public.settlement_consensus_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settlement_consensus_votes_service_role" ON public.settlement_consensus_votes FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_scv_proposal ON public.settlement_consensus_votes(proposal_id);
CREATE INDEX IF NOT EXISTS idx_scv_validator ON public.settlement_consensus_votes(validator_node_id);

-- Immutability trigger for votes
CREATE TRIGGER prevent_consensus_vote_modification
  BEFORE UPDATE OR DELETE ON public.settlement_consensus_votes
  FOR EACH ROW EXECUTE FUNCTION public.prevent_modification();

-- 4. FINALITY PROOF REGISTRY
-- Cryptographic settlement finality proofs
CREATE TABLE IF NOT EXISTS public.settlement_finality_proofs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  proposal_id UUID NOT NULL REFERENCES public.settlement_epoch_proposals(id) UNIQUE,
  epoch_id UUID NOT NULL REFERENCES public.settlement_epochs(id),
  
  -- Finality data
  finality_type TEXT NOT NULL DEFAULT 'quorum' CHECK (finality_type IN ('quorum', 'unanimous', 'supermajority', 'emergency_override')),
  finality_reached_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Proof data
  merkle_root TEXT NOT NULL,
  aggregated_signature TEXT NOT NULL,
  validator_signatures JSONB NOT NULL DEFAULT '[]',
  quorum_achieved_pct NUMERIC NOT NULL,
  participating_validators INTEGER NOT NULL,
  total_active_validators INTEGER NOT NULL,
  total_stake_voted NUMERIC NOT NULL DEFAULT 0,
  total_stake_eligible NUMERIC NOT NULL DEFAULT 0,
  
  -- Settlement summary
  transaction_count INTEGER NOT NULL,
  total_amount NUMERIC NOT NULL,
  settlement_currency TEXT NOT NULL DEFAULT 'EUR',
  
  -- Chain linkage (clearing house style)
  proof_hash TEXT NOT NULL,
  previous_proof_hash TEXT,
  proof_sequence BIGINT GENERATED ALWAYS AS IDENTITY,
  
  -- Regulatory audit
  regulatory_snapshot JSONB DEFAULT '{}',
  audit_trail_hash TEXT,
  retention_until TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '10 years'),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.settlement_finality_proofs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settlement_finality_proofs_service_role" ON public.settlement_finality_proofs FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_sfp_epoch ON public.settlement_finality_proofs(epoch_id);
CREATE INDEX IF NOT EXISTS idx_sfp_sequence ON public.settlement_finality_proofs(proof_sequence);

-- Immutability
CREATE TRIGGER prevent_finality_proof_modification
  BEFORE UPDATE OR DELETE ON public.settlement_finality_proofs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_modification();

-- 5. VALIDATOR FAULT LOG
CREATE TABLE IF NOT EXISTS public.validator_fault_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  validator_node_id UUID NOT NULL REFERENCES public.validator_nodes(id),
  fault_type TEXT NOT NULL CHECK (fault_type IN (
    'missed_vote', 'late_vote', 'invalid_signature', 'double_vote',
    'byzantine_behavior', 'offline', 'merkle_mismatch', 'protocol_violation'
  )),
  severity TEXT NOT NULL DEFAULT 'warning' CHECK (severity IN ('info', 'warning', 'critical', 'fatal')),
  epoch_id UUID REFERENCES public.settlement_epochs(id),
  proposal_id UUID REFERENCES public.settlement_epoch_proposals(id),
  evidence JSONB DEFAULT '{}',
  penalty_applied NUMERIC DEFAULT 0,
  penalty_currency TEXT DEFAULT 'EUR',
  auto_action TEXT CHECK (auto_action IN ('none', 'warn', 'suspend', 'slash_stake', 'revoke')),
  resolved_at TIMESTAMPTZ,
  resolved_by UUID,
  resolution_notes TEXT,
  fault_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.validator_fault_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "validator_fault_log_service_role" ON public.validator_fault_log FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_vfl_validator ON public.validator_fault_log(validator_node_id);
CREATE INDEX IF NOT EXISTS idx_vfl_severity ON public.validator_fault_log(severity);
CREATE INDEX IF NOT EXISTS idx_vfl_type ON public.validator_fault_log(fault_type);

-- =====================================================
-- RPC FUNCTIONS
-- =====================================================

-- 6. SUBMIT SETTLEMENT EPOCH PROPOSAL
CREATE OR REPLACE FUNCTION public.submit_epoch_proposal(
  p_epoch_id UUID,
  p_proposer_node_id UUID,
  p_merkle_root TEXT,
  p_transaction_hashes TEXT[],
  p_total_amount NUMERIC,
  p_transaction_count INTEGER,
  p_region TEXT DEFAULT 'EU',
  p_proposal_type TEXT DEFAULT 'standard',
  p_priority INTEGER DEFAULT 5
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_proposal_id UUID;
  v_node_status TEXT;
  v_previous_hash TEXT;
  v_proposal_hash TEXT;
  v_quorum_pct NUMERIC;
  v_voting_window INTERVAL;
BEGIN
  -- Validate proposer node
  SELECT status INTO v_node_status FROM validator_nodes WHERE id = p_proposer_node_id;
  IF v_node_status IS NULL OR v_node_status != 'active' THEN
    RAISE EXCEPTION 'Proposer node is not active: %', COALESCE(v_node_status, 'not found');
  END IF;

  -- Get previous proposal hash for chaining
  SELECT proposal_hash INTO v_previous_hash
  FROM settlement_epoch_proposals
  WHERE region = p_region
  ORDER BY created_at DESC LIMIT 1;

  -- Set quorum based on proposal type
  v_quorum_pct := CASE p_proposal_type
    WHEN 'standard' THEN 66.67
    WHEN 'emergency' THEN 51.0
    WHEN 'rebalance' THEN 75.0
    WHEN 'contingency' THEN 80.0
    ELSE 66.67
  END;

  -- Set voting window
  v_voting_window := CASE p_proposal_type
    WHEN 'emergency' THEN INTERVAL '2 minutes'
    WHEN 'standard' THEN INTERVAL '5 minutes'
    ELSE INTERVAL '10 minutes'
  END;

  -- Generate proposal hash
  v_proposal_hash := encode(
    sha256(
      (COALESCE(v_previous_hash, 'GENESIS') || '|' ||
       p_epoch_id::TEXT || '|' ||
       p_merkle_root || '|' ||
       p_total_amount::TEXT || '|' ||
       p_transaction_count::TEXT || '|' ||
       now()::TEXT)::BYTEA
    ), 'hex'
  );

  INSERT INTO settlement_epoch_proposals (
    epoch_id, proposer_node_id, proposal_type,
    transaction_count, total_settlement_amount, settlement_currency,
    merkle_root, merkle_tree_depth, transaction_hashes,
    required_quorum_pct, voting_starts_at, voting_ends_at,
    proposal_hash, previous_proposal_hash,
    region, priority, status
  ) VALUES (
    p_epoch_id, p_proposer_node_id, p_proposal_type,
    p_transaction_count, p_total_amount, 'EUR',
    p_merkle_root, CEIL(LOG(2, GREATEST(array_length(p_transaction_hashes, 1), 1)))::INTEGER, p_transaction_hashes,
    v_quorum_pct, now(), now() + v_voting_window,
    v_proposal_hash, v_previous_hash,
    p_region, p_priority, 'voting'
  )
  RETURNING id INTO v_proposal_id;

  RETURN v_proposal_id;
END;
$$;

-- 7. CAST SETTLEMENT CONSENSUS VOTE
CREATE OR REPLACE FUNCTION public.cast_consensus_vote(
  p_proposal_id UUID,
  p_validator_node_id UUID,
  p_vote TEXT,
  p_vote_signature TEXT,
  p_validation_checks JSONB DEFAULT '{}',
  p_rejection_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_proposal RECORD;
  v_node RECORD;
  v_vote_hash TEXT;
  v_total_weight NUMERIC;
  v_approve_weight NUMERIC;
  v_approval_pct NUMERIC;
  v_new_status TEXT;
BEGIN
  -- Get proposal
  SELECT * INTO v_proposal FROM settlement_epoch_proposals WHERE id = p_proposal_id;
  IF v_proposal IS NULL THEN
    RAISE EXCEPTION 'Proposal not found';
  END IF;
  IF v_proposal.status NOT IN ('voting', 'proposed') THEN
    RAISE EXCEPTION 'Proposal not in voting state: %', v_proposal.status;
  END IF;
  IF now() > v_proposal.voting_ends_at THEN
    RAISE EXCEPTION 'Voting period has expired';
  END IF;

  -- Get validator
  SELECT * INTO v_node FROM validator_nodes WHERE id = p_validator_node_id AND status = 'active';
  IF v_node IS NULL THEN
    RAISE EXCEPTION 'Validator node not active or not found';
  END IF;

  -- Generate vote hash
  v_vote_hash := encode(
    sha256(
      (p_proposal_id::TEXT || '|' || p_validator_node_id::TEXT || '|' ||
       p_vote || '|' || p_vote_signature || '|' || now()::TEXT)::BYTEA
    ), 'hex'
  );

  -- Insert vote
  INSERT INTO settlement_consensus_votes (
    proposal_id, validator_node_id, vote,
    voting_weight, stake_at_vote,
    vote_signature, vote_hash,
    validation_checks, rejection_reason
  ) VALUES (
    p_proposal_id, p_validator_node_id, p_vote,
    v_node.voting_weight, v_node.stake_amount,
    p_vote_signature, v_vote_hash,
    p_validation_checks, p_rejection_reason
  );

  -- Update validator stats
  UPDATE validator_nodes
  SET total_validations = total_validations + 1,
      updated_at = now()
  WHERE id = p_validator_node_id;

  -- Calculate current approval
  SELECT
    COALESCE(SUM(voting_weight), 0),
    COALESCE(SUM(CASE WHEN vote = 'approve' THEN voting_weight ELSE 0 END), 0)
  INTO v_total_weight, v_approve_weight
  FROM settlement_consensus_votes
  WHERE proposal_id = p_proposal_id;

  -- Get total eligible weight
  v_approval_pct := CASE WHEN v_total_weight > 0
    THEN ROUND((v_approve_weight / v_total_weight) * 100, 2)
    ELSE 0
  END;

  -- Check quorum
  v_new_status := v_proposal.status;
  IF v_approval_pct >= v_proposal.required_quorum_pct THEN
    v_new_status := 'quorum_reached';
  END IF;

  -- Update proposal
  UPDATE settlement_epoch_proposals
  SET current_approval_pct = v_approval_pct,
      status = v_new_status,
      updated_at = now()
  WHERE id = p_proposal_id;

  RETURN jsonb_build_object(
    'vote_id', v_vote_hash,
    'approval_pct', v_approval_pct,
    'quorum_required', v_proposal.required_quorum_pct,
    'quorum_reached', v_approval_pct >= v_proposal.required_quorum_pct,
    'proposal_status', v_new_status
  );
END;
$$;

-- 8. FINALIZE SETTLEMENT WITH PROOF GENERATION
CREATE OR REPLACE FUNCTION public.finalize_settlement_consensus(
  p_proposal_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_proposal RECORD;
  v_proof_id UUID;
  v_previous_proof_hash TEXT;
  v_proof_hash TEXT;
  v_audit_trail_hash TEXT;
  v_validator_sigs JSONB;
  v_participating INTEGER;
  v_total_active INTEGER;
  v_total_stake_voted NUMERIC;
  v_total_stake_eligible NUMERIC;
  v_aggregated_sig TEXT;
  v_finality_type TEXT;
BEGIN
  -- Get proposal with quorum
  SELECT * INTO v_proposal FROM settlement_epoch_proposals
  WHERE id = p_proposal_id AND status = 'quorum_reached';
  IF v_proposal IS NULL THEN
    RAISE EXCEPTION 'Proposal not found or quorum not reached';
  END IF;

  -- Collect validator signatures
  SELECT
    jsonb_agg(jsonb_build_object(
      'validator_id', validator_node_id,
      'vote', vote,
      'signature', vote_signature,
      'weight', voting_weight,
      'stake', stake_at_vote
    )),
    COUNT(*),
    COALESCE(SUM(stake_at_vote), 0)
  INTO v_validator_sigs, v_participating, v_total_stake_voted
  FROM settlement_consensus_votes
  WHERE proposal_id = p_proposal_id AND vote = 'approve';

  -- Get total active validators and stake
  SELECT COUNT(*), COALESCE(SUM(stake_amount), 0)
  INTO v_total_active, v_total_stake_eligible
  FROM validator_nodes WHERE status = 'active';

  -- Determine finality type
  v_finality_type := CASE
    WHEN v_proposal.current_approval_pct >= 100 THEN 'unanimous'
    WHEN v_proposal.current_approval_pct >= 90 THEN 'supermajority'
    ELSE 'quorum'
  END;

  -- Get previous proof hash
  SELECT proof_hash INTO v_previous_proof_hash
  FROM settlement_finality_proofs
  ORDER BY proof_sequence DESC LIMIT 1;

  -- Generate aggregated signature (hash of all validator sigs)
  v_aggregated_sig := encode(
    sha256((v_validator_sigs::TEXT)::BYTEA), 'hex'
  );

  -- Generate proof hash (chained)
  v_proof_hash := encode(
    sha256(
      (COALESCE(v_previous_proof_hash, 'GENESIS_PROOF') || '|' ||
       v_proposal.merkle_root || '|' ||
       v_aggregated_sig || '|' ||
       v_proposal.total_settlement_amount::TEXT || '|' ||
       v_proposal.transaction_count::TEXT || '|' ||
       now()::TEXT)::BYTEA
    ), 'hex'
  );

  -- Generate audit trail hash
  v_audit_trail_hash := encode(
    sha256(
      (v_proof_hash || '|' || v_proposal.proposal_hash || '|' ||
       v_proposal.epoch_id::TEXT || '|' || v_finality_type)::BYTEA
    ), 'hex'
  );

  -- Create finality proof
  INSERT INTO settlement_finality_proofs (
    proposal_id, epoch_id,
    finality_type, finality_reached_at,
    merkle_root, aggregated_signature, validator_signatures,
    quorum_achieved_pct, participating_validators, total_active_validators,
    total_stake_voted, total_stake_eligible,
    transaction_count, total_amount, settlement_currency,
    proof_hash, previous_proof_hash,
    audit_trail_hash,
    regulatory_snapshot
  ) VALUES (
    p_proposal_id, v_proposal.epoch_id,
    v_finality_type, now(),
    v_proposal.merkle_root, v_aggregated_sig, v_validator_sigs,
    v_proposal.current_approval_pct, v_participating, v_total_active,
    v_total_stake_voted, v_total_stake_eligible,
    v_proposal.transaction_count, v_proposal.total_settlement_amount, v_proposal.settlement_currency,
    v_proof_hash, v_previous_proof_hash,
    v_audit_trail_hash,
    jsonb_build_object(
      'finalized_at', now(),
      'region', v_proposal.region,
      'proposal_type', v_proposal.proposal_type,
      'priority', v_proposal.priority,
      'quorum_model', 'stake_weighted_hybrid'
    )
  )
  RETURNING id INTO v_proof_id;

  -- Update proposal to finalized
  UPDATE settlement_epoch_proposals
  SET status = 'finalized',
      finalized_at = now(),
      finality_signature = v_aggregated_sig,
      updated_at = now()
  WHERE id = p_proposal_id;

  RETURN jsonb_build_object(
    'proof_id', v_proof_id,
    'proof_hash', v_proof_hash,
    'previous_proof_hash', v_previous_proof_hash,
    'finality_type', v_finality_type,
    'merkle_root', v_proposal.merkle_root,
    'participating_validators', v_participating,
    'total_active_validators', v_total_active,
    'quorum_pct', v_proposal.current_approval_pct,
    'stake_coverage_pct', ROUND((v_total_stake_voted / GREATEST(v_total_stake_eligible, 1)) * 100, 2),
    'settlement_amount', v_proposal.total_settlement_amount,
    'transaction_count', v_proposal.transaction_count,
    'audit_trail_hash', v_audit_trail_hash
  );
END;
$$;

-- 9. LOG VALIDATOR FAULT WITH AUTO-ACTION
CREATE OR REPLACE FUNCTION public.log_validator_fault(
  p_validator_node_id UUID,
  p_fault_type TEXT,
  p_severity TEXT DEFAULT 'warning',
  p_epoch_id UUID DEFAULT NULL,
  p_proposal_id UUID DEFAULT NULL,
  p_evidence JSONB DEFAULT '{}'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_node RECORD;
  v_auto_action TEXT := 'none';
  v_penalty NUMERIC := 0;
  v_fault_hash TEXT;
  v_fault_count BIGINT;
BEGIN
  SELECT * INTO v_node FROM validator_nodes WHERE id = p_validator_node_id;
  IF v_node IS NULL THEN
    RAISE EXCEPTION 'Validator node not found';
  END IF;

  -- Count recent faults (last 24h)
  SELECT COUNT(*) INTO v_fault_count
  FROM validator_fault_log
  WHERE validator_node_id = p_validator_node_id
    AND created_at > now() - INTERVAL '24 hours';

  -- Determine auto-action
  IF p_severity = 'fatal' OR p_fault_type = 'double_vote' THEN
    v_auto_action := 'revoke';
    v_penalty := v_node.stake_amount * 0.10; -- 10% slash
  ELSIF p_severity = 'critical' OR v_fault_count >= 5 THEN
    v_auto_action := 'suspend';
    v_penalty := v_node.stake_amount * 0.02; -- 2% slash
  ELSIF p_fault_type = 'byzantine_behavior' THEN
    v_auto_action := 'slash_stake';
    v_penalty := v_node.stake_amount * 0.05; -- 5% slash
  ELSIF v_fault_count >= 3 THEN
    v_auto_action := 'warn';
  END IF;

  -- Generate fault hash
  v_fault_hash := encode(
    sha256(
      (p_validator_node_id::TEXT || '|' || p_fault_type || '|' ||
       p_severity || '|' || now()::TEXT || '|' || p_evidence::TEXT)::BYTEA
    ), 'hex'
  );

  -- Log fault
  INSERT INTO validator_fault_log (
    validator_node_id, fault_type, severity,
    epoch_id, proposal_id, evidence,
    penalty_applied, penalty_currency,
    auto_action, fault_hash
  ) VALUES (
    p_validator_node_id, p_fault_type, p_severity,
    p_epoch_id, p_proposal_id, p_evidence,
    v_penalty, v_node.stake_currency,
    v_auto_action, v_fault_hash
  );

  -- Apply auto-action
  IF v_auto_action IN ('suspend', 'revoke') THEN
    UPDATE validator_nodes
    SET status = CASE v_auto_action WHEN 'revoke' THEN 'revoked' ELSE 'suspended' END,
        total_faults = total_faults + 1,
        updated_at = now()
    WHERE id = p_validator_node_id;
  ELSIF v_auto_action = 'slash_stake' THEN
    UPDATE validator_nodes
    SET stake_amount = GREATEST(stake_amount - v_penalty, 0),
        total_faults = total_faults + 1,
        updated_at = now()
    WHERE id = p_validator_node_id;
  ELSE
    UPDATE validator_nodes
    SET total_faults = total_faults + 1,
        updated_at = now()
    WHERE id = p_validator_node_id;
  END IF;

  RETURN jsonb_build_object(
    'fault_hash', v_fault_hash,
    'auto_action', v_auto_action,
    'penalty_applied', v_penalty,
    'recent_faults_24h', v_fault_count + 1,
    'validator_status', CASE
      WHEN v_auto_action = 'revoke' THEN 'revoked'
      WHEN v_auto_action = 'suspend' THEN 'suspended'
      ELSE v_node.status
    END
  );
END;
$$;
