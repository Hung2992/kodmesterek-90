
-- ⚠️ 1. Risk Profile Refresh: atomic with table lock
CREATE OR REPLACE FUNCTION public.refresh_risk_profiles()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Exclusive lock prevents parallel refresh race
  LOCK TABLE payroll_risk_profile_history IN EXCLUSIVE MODE;

  UPDATE payroll_risk_profile_history
  SET valid_to = now()
  WHERE valid_to IS NULL;

  INSERT INTO payroll_risk_profile_history (
    user_id, avg_amount, stddev_amount, transaction_count,
    risk_tier, snapshot_reason, valid_from, valid_to
  )
  SELECT user_id, avg_amount, stddev_amount, transaction_count,
    risk_tier, 'scheduled_refresh', now(), NULL
  FROM payroll_risk_profiles;

  INSERT INTO payroll_risk_profiles (user_id, avg_amount, stddev_amount, transaction_count, risk_tier, last_refreshed)
  SELECT
    user_id, AVG(amount), COALESCE(STDDEV(amount), 0), COUNT(*),
    CASE
      WHEN COUNT(*) < 3 THEN 'new'
      WHEN COALESCE(STDDEV(amount), 0) / NULLIF(AVG(amount), 0) > 0.5 THEN 'high'
      WHEN COALESCE(STDDEV(amount), 0) / NULLIF(AVG(amount), 0) > 0.25 THEN 'medium'
      ELSE 'low'
    END,
    now()
  FROM salary_payments WHERE status = 'completed'
  GROUP BY user_id
  ON CONFLICT (user_id) DO UPDATE SET
    avg_amount = EXCLUDED.avg_amount, stddev_amount = EXCLUDED.stddev_amount,
    transaction_count = EXCLUDED.transaction_count, risk_tier = EXCLUDED.risk_tier,
    last_refreshed = now();
END;
$$;

-- ⚠️ 2. Descending indexes for latest-first audit queries
CREATE INDEX IF NOT EXISTS idx_compliance_audit_created_at_desc
  ON public.payroll_compliance_audit (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_financial_event_stream_created_at_desc
  ON public.financial_event_stream (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_execution_provenance_created_at_desc
  ON public.execution_provenance (created_at DESC);

-- ⚠️ 3. Ledger posting idempotency
ALTER TABLE public.journal_entries
  ADD COLUMN IF NOT EXISTS idempotency_key uuid DEFAULT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_journal_entries_idempotency
  ON public.journal_entries (idempotency_key) WHERE idempotency_key IS NOT NULL;

-- Update post_journal_entry with idempotency guard
CREATE OR REPLACE FUNCTION public.post_journal_entry(
  p_entry_id uuid,
  p_idempotency_key uuid DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_debit numeric;
  v_total_credit numeric;
  v_existing_id uuid;
BEGIN
  -- Idempotency check
  IF p_idempotency_key IS NOT NULL THEN
    SELECT id INTO v_existing_id FROM journal_entries
    WHERE idempotency_key = p_idempotency_key AND status = 'posted';
    IF FOUND THEN RETURN; END IF;
    UPDATE journal_entries SET idempotency_key = p_idempotency_key WHERE id = p_entry_id;
  END IF;

  SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;

  SELECT
    COALESCE(SUM(CASE WHEN entry_type = 'debit' THEN amount ELSE 0 END), 0),
    COALESCE(SUM(CASE WHEN entry_type = 'credit' THEN amount ELSE 0 END), 0)
  INTO v_total_debit, v_total_credit
  FROM journal_lines WHERE journal_entry_id = p_entry_id;

  IF v_total_debit != v_total_credit THEN
    RAISE EXCEPTION 'Unbalanced entry %: debit=% credit=%', p_entry_id, v_total_debit, v_total_credit;
  END IF;

  UPDATE journal_entries
  SET status = 'posted', posted_at = now(), updated_at = now()
  WHERE id = p_entry_id AND status = 'draft';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Entry % not found or not draft', p_entry_id;
  END IF;
END;
$$;

-- ⭐ Settlement Finality Sealing
CREATE TABLE IF NOT EXISTS public.ledger_finality_seal (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id uuid NOT NULL REFERENCES journal_entries(id),
  finality_hash text NOT NULL,
  previous_finality_hash text,
  finalized_at timestamptz NOT NULL DEFAULT now(),
  finalized_by uuid NOT NULL DEFAULT auth.uid(),
  seal_metadata jsonb DEFAULT '{}'::jsonb,
  CONSTRAINT uq_finality_journal UNIQUE (journal_entry_id)
);

ALTER TABLE public.ledger_finality_seal ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Finality seals read by authenticated" ON public.ledger_finality_seal
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Finality seals immutable no update" ON public.ledger_finality_seal
  FOR UPDATE USING (false) WITH CHECK (false);
CREATE POLICY "Finality seals immutable no delete" ON public.ledger_finality_seal
  FOR DELETE USING (false);
CREATE POLICY "Finality seals insert by authenticated" ON public.ledger_finality_seal
  FOR INSERT TO authenticated WITH CHECK (true);

-- Trigger: prevent mutation
CREATE OR REPLACE FUNCTION public.prevent_finality_seal_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'Finality seals are immutable';
END;
$$;

CREATE TRIGGER trg_prevent_finality_seal_update
  BEFORE UPDATE ON public.ledger_finality_seal
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();

CREATE TRIGGER trg_prevent_finality_seal_delete
  BEFORE DELETE ON public.ledger_finality_seal
  FOR EACH ROW EXECUTE FUNCTION prevent_finality_seal_mutation();

-- Hash chain seal function
CREATE OR REPLACE FUNCTION public.seal_journal_entry(p_entry_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seal_id uuid;
  v_prev_hash text;
  v_hash text;
  v_entry record;
BEGIN
  SELECT * INTO v_entry FROM journal_entries WHERE id = p_entry_id AND status = 'posted';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Entry % must be posted before sealing', p_entry_id;
  END IF;

  IF EXISTS (SELECT 1 FROM ledger_finality_seal WHERE journal_entry_id = p_entry_id) THEN
    RAISE EXCEPTION 'Entry % already sealed', p_entry_id;
  END IF;

  SELECT finality_hash INTO v_prev_hash
  FROM ledger_finality_seal ORDER BY finalized_at DESC, id DESC LIMIT 1;

  v_hash := encode(digest(
    COALESCE(v_prev_hash, 'GENESIS') || '|' ||
    p_entry_id::text || '|' ||
    v_entry.total_amount::text || '|' ||
    v_entry.currency || '|' ||
    now()::text,
    'sha256'
  ), 'hex');

  INSERT INTO ledger_finality_seal (journal_entry_id, finality_hash, previous_finality_hash, finalized_by)
  VALUES (p_entry_id, v_hash, v_prev_hash, auth.uid())
  RETURNING id INTO v_seal_id;

  RETURN v_seal_id;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_finality_seal_finalized_at_desc
  ON public.ledger_finality_seal (finalized_at DESC);
