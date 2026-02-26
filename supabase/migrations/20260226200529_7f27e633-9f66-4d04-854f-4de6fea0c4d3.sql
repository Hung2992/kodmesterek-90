
-- ============================================
-- 📒 DOUBLE-ENTRY LEDGER SYSTEM
-- ============================================

-- 1️⃣ Ledger Accounts (számviteli számlák)
CREATE TABLE public.ledger_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('asset','liability','equity','revenue','expense')),
  parent_id UUID REFERENCES public.ledger_accounts(id),
  bank_account_id UUID REFERENCES public.platform_bank_accounts(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_ledger_accounts_type ON public.ledger_accounts(type);
CREATE INDEX idx_ledger_accounts_code ON public.ledger_accounts(code);
CREATE INDEX idx_ledger_accounts_bank ON public.ledger_accounts(bank_account_id);

-- 2️⃣ Journal Entries (immutable tranzakció fej)
CREATE TABLE public.journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_number BIGINT GENERATED ALWAYS AS IDENTITY,
  reference TEXT,
  description TEXT,
  currency TEXT NOT NULL DEFAULT 'HUF' CHECK (currency IN ('HUF','EUR','USD','GBP','CHF')),
  posted BOOLEAN NOT NULL DEFAULT false,
  posted_at TIMESTAMPTZ,
  posted_by UUID REFERENCES auth.users(id),
  reversed_by UUID REFERENCES public.journal_entries(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  -- Once posted, cannot be unposted
  CONSTRAINT posted_must_have_timestamp CHECK (
    (posted = false AND posted_at IS NULL) OR
    (posted = true AND posted_at IS NOT NULL)
  )
);

CREATE INDEX idx_journal_entries_posted ON public.journal_entries(posted);
CREATE INDEX idx_journal_entries_created ON public.journal_entries(created_at DESC);
CREATE INDEX idx_journal_entries_reference ON public.journal_entries(reference);

-- 3️⃣ Journal Lines (debit/credit sorok)
CREATE TABLE public.journal_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id UUID NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  ledger_account_id UUID NOT NULL REFERENCES public.ledger_accounts(id),
  description TEXT,
  debit NUMERIC(18,4) NOT NULL DEFAULT 0,
  credit NUMERIC(18,4) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Exactly one of debit/credit must be positive
  CONSTRAINT debit_or_credit CHECK (
    (debit > 0 AND credit = 0) OR (credit > 0 AND debit = 0)
  )
);

CREATE INDEX idx_journal_lines_entry ON public.journal_lines(journal_entry_id);
CREATE INDEX idx_journal_lines_account ON public.journal_lines(ledger_account_id);

-- 4️⃣ IMMUTABILITY: Block UPDATE/DELETE on posted entries
CREATE OR REPLACE FUNCTION public.protect_posted_journal_entry()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.posted = true THEN
      RAISE EXCEPTION 'Posted journal entries cannot be deleted. Create a reversal entry instead.';
    END IF;
    RETURN OLD;
  END IF;
  IF TG_OP = 'UPDATE' THEN
    IF OLD.posted = true THEN
      -- Only allow setting reversed_by on posted entries
      IF NEW.posted IS DISTINCT FROM OLD.posted
        OR NEW.reference IS DISTINCT FROM OLD.reference
        OR NEW.description IS DISTINCT FROM OLD.description
        OR NEW.currency IS DISTINCT FROM OLD.currency
        OR NEW.created_by IS DISTINCT FROM OLD.created_by
      THEN
        RAISE EXCEPTION 'Posted journal entries are immutable. Create a reversal entry instead.';
      END IF;
    END IF;
    RETURN NEW;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER immutable_posted_entries
BEFORE UPDATE OR DELETE ON public.journal_entries
FOR EACH ROW
EXECUTE FUNCTION public.protect_posted_journal_entry();

-- 5️⃣ IMMUTABILITY: Block changes to lines of posted entries
CREATE OR REPLACE FUNCTION public.protect_posted_journal_lines()
RETURNS trigger AS $$
DECLARE
  entry_posted BOOLEAN;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT posted INTO entry_posted FROM public.journal_entries WHERE id = NEW.journal_entry_id;
    IF entry_posted = true THEN
      RAISE EXCEPTION 'Cannot add lines to a posted journal entry.';
    END IF;
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' OR TG_OP = 'DELETE' THEN
    SELECT posted INTO entry_posted FROM public.journal_entries WHERE id = OLD.journal_entry_id;
    IF entry_posted = true THEN
      RAISE EXCEPTION 'Cannot modify lines of a posted journal entry. Create a reversal.';
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER immutable_posted_lines
BEFORE INSERT OR UPDATE OR DELETE ON public.journal_lines
FOR EACH ROW
EXECUTE FUNCTION public.protect_posted_journal_lines();

-- 6️⃣ BALANCE ENFORCEMENT: SUM(debit) = SUM(credit) at post time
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
  SELECT posted INTO is_posted FROM journal_entries WHERE id = p_entry_id;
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

-- 7️⃣ REVERSAL FUNCTION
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
  SELECT * INTO original FROM journal_entries WHERE id = p_entry_id;
  IF original IS NULL THEN
    RAISE EXCEPTION 'Journal entry not found';
  END IF;
  IF original.posted = false THEN
    RAISE EXCEPTION 'Cannot reverse an unposted entry';
  END IF;
  IF original.reversed_by IS NOT NULL THEN
    RAISE EXCEPTION 'Entry already reversed';
  END IF;

  -- Create reversal entry
  INSERT INTO journal_entries (reference, description, currency, created_by)
  VALUES (
    'REV-' || original.entry_number,
    p_reason || ' (reversal of #' || original.entry_number || ')',
    original.currency,
    auth.uid()
  ) RETURNING id INTO new_entry_id;

  -- Swap debit/credit
  INSERT INTO journal_lines (journal_entry_id, ledger_account_id, description, debit, credit)
  SELECT new_entry_id, ledger_account_id, 'Reversal: ' || COALESCE(description,''),
    credit, debit
  FROM journal_lines WHERE journal_entry_id = p_entry_id;

  -- Post the reversal
  PERFORM post_journal_entry(new_entry_id);

  -- Mark original as reversed
  UPDATE journal_entries SET reversed_by = new_entry_id WHERE id = p_entry_id;

  RETURN new_entry_id;
END;
$$;

REVOKE ALL ON FUNCTION public.reverse_journal_entry(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reverse_journal_entry(UUID, TEXT) TO authenticated;

-- 8️⃣ Balance query view
CREATE OR REPLACE VIEW public.ledger_balances AS
SELECT
  la.id AS account_id,
  la.code,
  la.name,
  la.type,
  COALESCE(SUM(jl.debit), 0) AS total_debit,
  COALESCE(SUM(jl.credit), 0) AS total_credit,
  CASE
    WHEN la.type IN ('asset','expense') THEN COALESCE(SUM(jl.debit),0) - COALESCE(SUM(jl.credit),0)
    ELSE COALESCE(SUM(jl.credit),0) - COALESCE(SUM(jl.debit),0)
  END AS balance
FROM public.ledger_accounts la
LEFT JOIN public.journal_lines jl ON jl.ledger_account_id = la.id
LEFT JOIN public.journal_entries je ON je.id = jl.journal_entry_id AND je.posted = true
GROUP BY la.id, la.code, la.name, la.type;

-- 9️⃣ Timestamp triggers
CREATE TRIGGER update_ledger_accounts_updated_at
BEFORE UPDATE ON public.ledger_accounts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 🔟 RLS policies
ALTER TABLE public.ledger_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_lines ENABLE ROW LEVEL SECURITY;

-- Ledger accounts: admin read, super_admin write
CREATE POLICY "admin_select_ledger_accounts" ON public.ledger_accounts
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "super_admin_insert_ledger_accounts" ON public.ledger_accounts
FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "super_admin_update_ledger_accounts" ON public.ledger_accounts
FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "no_delete_ledger_accounts" ON public.ledger_accounts
FOR DELETE TO authenticated USING (false);

-- Journal entries: admin read, super_admin + accountant write
CREATE POLICY "admin_select_journal_entries" ON public.journal_entries
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant'));

CREATE POLICY "accountant_insert_journal_entries" ON public.journal_entries
FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant'));

CREATE POLICY "accountant_update_journal_entries" ON public.journal_entries
FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant')) WITH CHECK (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant'));

CREATE POLICY "no_delete_journal_entries" ON public.journal_entries
FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

-- Journal lines: same as entries
CREATE POLICY "admin_select_journal_lines" ON public.journal_lines
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant'));

CREATE POLICY "accountant_insert_journal_lines" ON public.journal_lines
FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant'));

CREATE POLICY "accountant_update_journal_lines" ON public.journal_lines
FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant')) WITH CHECK (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant'));

CREATE POLICY "no_delete_journal_lines" ON public.journal_lines
FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

-- 1️⃣1️⃣ Seed alapvető számlatükör
INSERT INTO public.ledger_accounts (code, name, type) VALUES
  ('1000', 'Pénzeszközök', 'asset'),
  ('1010', 'OTP Platform Számla', 'asset'),
  ('1100', 'Vevőkövetelések', 'asset'),
  ('2000', 'Rövid lejáratú kötelezettségek', 'liability'),
  ('2100', 'Szállítói tartozások', 'liability'),
  ('3000', 'Saját tőke', 'equity'),
  ('4000', 'Árbevétel', 'revenue'),
  ('4100', 'Előfizetési bevétel', 'revenue'),
  ('4200', 'Jutalék bevétel', 'revenue'),
  ('5000', 'Üzemi költségek', 'expense'),
  ('5100', 'Platform működési költségek', 'expense'),
  ('5200', 'Partner kifizetések', 'expense');

-- Link OTP account to ledger
UPDATE public.ledger_accounts
SET bank_account_id = (SELECT id FROM public.platform_bank_accounts WHERE account_number = '11773360-02884015' LIMIT 1)
WHERE code = '1010';
