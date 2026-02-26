
-- ============================================
-- 🔴 CRITICAL FIXES + 🏦 PERIOD LOCKING ENGINE
-- ============================================

-- 1️⃣ Fix: bank_account linkable to asset OR liability
ALTER TABLE public.ledger_accounts DROP CONSTRAINT IF EXISTS bank_link_only_asset;
ALTER TABLE public.ledger_accounts ADD CONSTRAINT bank_link_asset_or_liability
  CHECK (bank_account_id IS NULL OR type IN ('asset','liability'));

-- 2️⃣ Fix: process_accounting_event status guard + SKIP LOCKED
CREATE OR REPLACE FUNCTION public.process_accounting_event(p_event_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  evt RECORD;
  rule RECORD;
  entry_id UUID;
  debit_account_id UUID;
  credit_account_id UUID;
BEGIN
  SELECT * INTO evt
  FROM accounting_events
  WHERE id = p_event_id AND status = 'pending'
  FOR UPDATE SKIP LOCKED;

  IF evt IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT * INTO rule FROM match_accounting_rule(evt.event_type, evt.metadata);

  IF rule.id IS NULL THEN
    UPDATE accounting_events
    SET status = 'skipped', error_message = 'No matching rule', processed_at = now()
    WHERE id = p_event_id;
    RETURN NULL;
  END IF;

  SELECT id INTO debit_account_id FROM ledger_accounts WHERE code = rule.debit_account_code AND is_active = true;
  SELECT id INTO credit_account_id FROM ledger_accounts WHERE code = rule.credit_account_code AND is_active = true;

  IF debit_account_id IS NULL OR credit_account_id IS NULL THEN
    UPDATE accounting_events
    SET status = 'failed', error_message = 'Ledger account not found or inactive', processed_at = now()
    WHERE id = p_event_id;
    RETURN NULL;
  END IF;

  INSERT INTO journal_entries (reference, description, currency, created_by)
  VALUES (
    COALESCE(evt.source_table, evt.event_type) || '-' || COALESCE(evt.source_id, evt.id::text),
    COALESCE(rule.description_template, evt.event_type),
    evt.currency,
    evt.created_by
  ) RETURNING id INTO entry_id;

  INSERT INTO journal_lines (journal_entry_id, ledger_account_id, description, debit, credit)
  VALUES (entry_id, debit_account_id, rule.description_template, evt.amount, 0);

  INSERT INTO journal_lines (journal_entry_id, ledger_account_id, description, debit, credit)
  VALUES (entry_id, credit_account_id, rule.description_template, 0, evt.amount);

  IF rule.auto_post = true THEN
    PERFORM post_journal_entry(entry_id);
  END IF;

  UPDATE accounting_events
  SET status = 'processed', rule_id = rule.id, journal_entry_id = entry_id, processed_at = now()
  WHERE id = p_event_id;

  RETURN entry_id;

EXCEPTION WHEN OTHERS THEN
  UPDATE accounting_events
  SET status = 'failed', error_message = SQLERRM, processed_at = now()
  WHERE id = p_event_id;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.process_accounting_event(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_accounting_event(UUID) TO authenticated;

-- 3️⃣ ACCOUNTING PERIODS TABLE
CREATE TABLE public.accounting_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closing','closed','locked')),
  closed_at TIMESTAMPTZ,
  closed_by UUID REFERENCES auth.users(id),
  closing_balance_snapshot JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT period_dates_valid CHECK (period_end >= period_start),
  CONSTRAINT no_overlapping_periods UNIQUE (period_start),
  CONSTRAINT no_overlapping_period_ends UNIQUE (period_end)
);

CREATE INDEX idx_accounting_periods_status ON public.accounting_periods(status);
CREATE INDEX idx_accounting_periods_dates ON public.accounting_periods(period_start, period_end);

CREATE TRIGGER update_accounting_periods_updated_at
BEFORE UPDATE ON public.accounting_periods
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Period immutability: closed/locked periods cannot be reopened
CREATE OR REPLACE FUNCTION public.protect_closed_periods()
RETURNS trigger AS $$
BEGIN
  IF OLD.status IN ('closed','locked') AND NEW.status = 'open' THEN
    RAISE EXCEPTION 'Closed/locked periods cannot be reopened. Create an adjustment period instead.';
  END IF;
  IF OLD.status = 'locked' AND NEW.status <> 'locked' THEN
    RAISE EXCEPTION 'Locked periods are permanently sealed.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER protect_period_status
BEFORE UPDATE ON public.accounting_periods
FOR EACH ROW EXECUTE FUNCTION public.protect_closed_periods();

-- 4️⃣ Block posting into closed periods
CREATE OR REPLACE FUNCTION public.check_period_open_for_posting()
RETURNS trigger AS $$
DECLARE
  period_status TEXT;
BEGIN
  IF NEW.posted = true AND (OLD.posted IS NULL OR OLD.posted = false) THEN
    SELECT ap.status INTO period_status
    FROM accounting_periods ap
    WHERE NEW.created_at::date BETWEEN ap.period_start AND ap.period_end
    LIMIT 1;

    IF period_status IN ('closed','locked') THEN
      RAISE EXCEPTION 'Cannot post to a closed/locked accounting period';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER check_period_before_post
BEFORE UPDATE ON public.journal_entries
FOR EACH ROW EXECUTE FUNCTION public.check_period_open_for_posting();

-- 5️⃣ Period closing function with balance snapshot
CREATE OR REPLACE FUNCTION public.close_accounting_period(p_period_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  period RECORD;
  balance_snapshot JSONB;
  unposted_count INT;
BEGIN
  SELECT * INTO period FROM accounting_periods WHERE id = p_period_id FOR UPDATE;

  IF period IS NULL THEN
    RAISE EXCEPTION 'Period not found';
  END IF;
  IF period.status <> 'open' AND period.status <> 'closing' THEN
    RAISE EXCEPTION 'Period is already closed or locked';
  END IF;

  -- Check for unposted entries in this period
  SELECT COUNT(*) INTO unposted_count
  FROM journal_entries
  WHERE posted = false
    AND created_at::date BETWEEN period.period_start AND period.period_end;

  IF unposted_count > 0 THEN
    RAISE EXCEPTION 'Cannot close period: % unposted journal entries remain', unposted_count;
  END IF;

  -- Generate balance snapshot
  SELECT jsonb_agg(jsonb_build_object(
    'account_code', la.code,
    'account_name', la.name,
    'type', la.type,
    'total_debit', COALESCE(SUM(CASE WHEN je.posted THEN jl.debit ELSE 0 END), 0),
    'total_credit', COALESCE(SUM(CASE WHEN je.posted THEN jl.credit ELSE 0 END), 0),
    'balance', CASE
      WHEN la.type IN ('asset','expense')
        THEN COALESCE(SUM(CASE WHEN je.posted THEN jl.debit ELSE 0 END),0)
           - COALESCE(SUM(CASE WHEN je.posted THEN jl.credit ELSE 0 END),0)
      ELSE COALESCE(SUM(CASE WHEN je.posted THEN jl.credit ELSE 0 END),0)
         - COALESCE(SUM(CASE WHEN je.posted THEN jl.debit ELSE 0 END),0)
    END
  ))
  INTO balance_snapshot
  FROM ledger_accounts la
  LEFT JOIN journal_lines jl ON jl.ledger_account_id = la.id
  LEFT JOIN journal_entries je ON je.id = jl.journal_entry_id
    AND je.created_at::date BETWEEN period.period_start AND period.period_end;

  UPDATE accounting_periods
  SET status = 'closed',
      closed_at = now(),
      closed_by = auth.uid(),
      closing_balance_snapshot = balance_snapshot
  WHERE id = p_period_id;
END;
$$;

REVOKE ALL ON FUNCTION public.close_accounting_period(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.close_accounting_period(UUID) TO authenticated;

-- 6️⃣ Lock period permanently (post-audit seal)
CREATE OR REPLACE FUNCTION public.lock_accounting_period(p_period_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  period RECORD;
BEGIN
  SELECT * INTO period FROM accounting_periods WHERE id = p_period_id FOR UPDATE;

  IF period IS NULL THEN RAISE EXCEPTION 'Period not found'; END IF;
  IF period.status <> 'closed' THEN
    RAISE EXCEPTION 'Only closed periods can be locked. Current status: %', period.status;
  END IF;

  UPDATE accounting_periods SET status = 'locked' WHERE id = p_period_id;
END;
$$;

REVOKE ALL ON FUNCTION public.lock_accounting_period(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lock_accounting_period(UUID) TO authenticated;

-- 7️⃣ RLS for accounting periods
ALTER TABLE public.accounting_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounting_periods FORCE ROW LEVEL SECURITY;

CREATE POLICY "admin_select_periods" ON public.accounting_periods
FOR SELECT TO authenticated USING (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant')
);

CREATE POLICY "super_admin_insert_periods" ON public.accounting_periods
FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "super_admin_update_periods" ON public.accounting_periods
FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "no_delete_periods" ON public.accounting_periods
FOR DELETE TO authenticated USING (false);

-- 8️⃣ Seed initial periods (2025-2026)
INSERT INTO public.accounting_periods (name, period_start, period_end) VALUES
  ('2025 Q1', '2025-01-01', '2025-03-31'),
  ('2025 Q2', '2025-04-01', '2025-06-30'),
  ('2025 Q3', '2025-07-01', '2025-09-30'),
  ('2025 Q4', '2025-10-01', '2025-12-31'),
  ('2026 Q1', '2026-01-01', '2026-03-31'),
  ('2026 Q2', '2026-04-01', '2026-06-30');

-- 9️⃣ Audit hash chain on journal entries
ALTER TABLE public.journal_entries
  ADD COLUMN entry_hash TEXT,
  ADD COLUMN previous_entry_hash TEXT;

CREATE OR REPLACE FUNCTION public.compute_journal_hash()
RETURNS trigger AS $$
DECLARE
  prev_hash TEXT;
BEGIN
  IF NEW.posted = true AND (OLD IS NULL OR OLD.posted = false) THEN
    SELECT entry_hash INTO prev_hash
    FROM journal_entries
    WHERE posted = true AND id <> NEW.id
    ORDER BY posted_at DESC NULLS LAST, entry_number DESC
    LIMIT 1;

    NEW.previous_entry_hash = COALESCE(prev_hash, 'GENESIS');
    NEW.entry_hash = encode(
      sha256(
        (NEW.id::text || NEW.entry_number::text || NEW.currency ||
         COALESCE(NEW.reference,'') || COALESCE(NEW.previous_entry_hash,''))::bytea
      ), 'hex'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER compute_hash_on_post
BEFORE UPDATE ON public.journal_entries
FOR EACH ROW EXECUTE FUNCTION public.compute_journal_hash();
