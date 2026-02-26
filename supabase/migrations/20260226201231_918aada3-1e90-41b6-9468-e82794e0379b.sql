
-- ============================================
-- 🔴 CRITICAL BUG FIXES
-- ============================================

-- 1️⃣ Fix balance view: filter by posted entries properly
DROP VIEW IF EXISTS public.ledger_balances;

CREATE VIEW public.ledger_balances
WITH (security_invoker = true)
AS
SELECT
  la.id AS account_id,
  la.code,
  la.name,
  la.type,
  COALESCE(SUM(CASE WHEN je.posted = true THEN jl.debit ELSE 0 END), 0) AS total_debit,
  COALESCE(SUM(CASE WHEN je.posted = true THEN jl.credit ELSE 0 END), 0) AS total_credit,
  CASE
    WHEN la.type IN ('asset','expense')
      THEN COALESCE(SUM(CASE WHEN je.posted = true THEN jl.debit ELSE 0 END),0)
         - COALESCE(SUM(CASE WHEN je.posted = true THEN jl.credit ELSE 0 END),0)
    ELSE COALESCE(SUM(CASE WHEN je.posted = true THEN jl.credit ELSE 0 END),0)
       - COALESCE(SUM(CASE WHEN je.posted = true THEN jl.debit ELSE 0 END),0)
  END AS balance
FROM public.ledger_accounts la
LEFT JOIN public.journal_lines jl ON jl.ledger_account_id = la.id
LEFT JOIN public.journal_entries je ON je.id = jl.journal_entry_id
GROUP BY la.id, la.code, la.name, la.type;

-- 2️⃣ Fix concurrency: post_journal_entry with FOR UPDATE lock
CREATE OR REPLACE FUNCTION public.post_journal_entry(p_entry_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_debit NUMERIC(18,4);
  total_credit NUMERIC(18,4);
  line_count INT;
  is_posted BOOLEAN;
BEGIN
  -- Lock the row to prevent race conditions
  SELECT posted INTO is_posted
  FROM journal_entries
  WHERE id = p_entry_id
  FOR UPDATE;

  IF is_posted IS NULL THEN
    RAISE EXCEPTION 'Journal entry not found: %', p_entry_id;
  END IF;
  IF is_posted = true THEN
    RAISE EXCEPTION 'Journal entry already posted';
  END IF;

  SELECT COUNT(*), COALESCE(SUM(debit),0), COALESCE(SUM(credit),0)
  INTO line_count, total_debit, total_credit
  FROM journal_lines WHERE journal_entry_id = p_entry_id;

  IF line_count < 2 THEN
    RAISE EXCEPTION 'Journal entry must have at least 2 lines';
  END IF;

  IF total_debit <> total_credit THEN
    RAISE EXCEPTION 'Journal entry is not balanced: debit=% credit=%', total_debit, total_credit;
  END IF;

  UPDATE journal_entries
  SET posted = true, posted_at = now(), posted_by = auth.uid()
  WHERE id = p_entry_id;
END;
$$;

REVOKE ALL ON FUNCTION public.post_journal_entry(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.post_journal_entry(UUID) TO authenticated;

-- 3️⃣ FORCE ROW LEVEL SECURITY on financial tables
ALTER TABLE public.journal_entries FORCE ROW LEVEL SECURITY;
ALTER TABLE public.journal_lines FORCE ROW LEVEL SECURITY;
ALTER TABLE public.ledger_accounts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.platform_bank_accounts FORCE ROW LEVEL SECURITY;

-- 4️⃣ Explicit UNIQUE on entry_number
ALTER TABLE public.journal_entries
  ADD CONSTRAINT journal_entries_entry_number_unique UNIQUE (entry_number);

-- 5️⃣ Bank account only linkable to asset-type ledger accounts
ALTER TABLE public.ledger_accounts
  ADD CONSTRAINT bank_link_only_asset
  CHECK (bank_account_id IS NULL OR type = 'asset');

-- 6️⃣ Add reversal_of field for bidirectional reversal tracking
ALTER TABLE public.journal_entries
  ADD COLUMN reversal_of UUID REFERENCES public.journal_entries(id);

-- Update reverse function to set both directions
CREATE OR REPLACE FUNCTION public.reverse_journal_entry(p_entry_id UUID, p_reason TEXT DEFAULT 'Reversal')
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  original RECORD;
  new_entry_id UUID;
BEGIN
  -- Lock original entry
  SELECT * INTO original
  FROM journal_entries
  WHERE id = p_entry_id
  FOR UPDATE;

  IF original IS NULL THEN
    RAISE EXCEPTION 'Journal entry not found';
  END IF;
  IF original.posted = false THEN
    RAISE EXCEPTION 'Cannot reverse an unposted entry';
  END IF;
  IF original.reversed_by IS NOT NULL THEN
    RAISE EXCEPTION 'Entry already reversed';
  END IF;

  INSERT INTO journal_entries (reference, description, currency, created_by, reversal_of)
  VALUES (
    'REV-' || original.entry_number,
    p_reason || ' (reversal of #' || original.entry_number || ')',
    original.currency,
    auth.uid(),
    p_entry_id
  ) RETURNING id INTO new_entry_id;

  INSERT INTO journal_lines (journal_entry_id, ledger_account_id, description, debit, credit)
  SELECT new_entry_id, ledger_account_id, 'Reversal: ' || COALESCE(description,''),
    credit, debit
  FROM journal_lines WHERE journal_entry_id = p_entry_id;

  PERFORM post_journal_entry(new_entry_id);

  UPDATE journal_entries SET reversed_by = new_entry_id WHERE id = p_entry_id;

  RETURN new_entry_id;
END;
$$;

REVOKE ALL ON FUNCTION public.reverse_journal_entry(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reverse_journal_entry(UUID, TEXT) TO authenticated;
