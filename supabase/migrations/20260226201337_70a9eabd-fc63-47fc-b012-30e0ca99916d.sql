
-- ============================================
-- 🧠 AI ACCOUNTING RULE ENGINE
-- ============================================

-- 1️⃣ Accounting Rules (multi-condition JSONB)
CREATE TABLE public.accounting_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  priority INT NOT NULL DEFAULT 100,
  conditions JSONB DEFAULT '{}',
  debit_account_code TEXT NOT NULL,
  credit_account_code TEXT NOT NULL,
  description_template TEXT,
  currency TEXT DEFAULT 'HUF' CHECK (currency IN ('HUF','EUR','USD','GBP','CHF')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  auto_post BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  CONSTRAINT valid_account_codes CHECK (
    debit_account_code ~ '^\d{4}$' AND credit_account_code ~ '^\d{4}$'
  )
);

CREATE INDEX idx_accounting_rules_event ON public.accounting_rules(event_type, is_active);
CREATE INDEX idx_accounting_rules_priority ON public.accounting_rules(priority);

-- Timestamp trigger
CREATE TRIGGER update_accounting_rules_updated_at
BEFORE UPDATE ON public.accounting_rules
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2️⃣ Accounting Event Log (what triggered what)
CREATE TABLE public.accounting_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  source_table TEXT,
  source_id TEXT,
  amount NUMERIC(18,4) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'HUF',
  metadata JSONB DEFAULT '{}',
  rule_id UUID REFERENCES public.accounting_rules(id),
  journal_entry_id UUID REFERENCES public.journal_entries(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processed','failed','skipped')),
  error_message TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  idempotency_key TEXT UNIQUE
);

CREATE INDEX idx_accounting_events_status ON public.accounting_events(status);
CREATE INDEX idx_accounting_events_type ON public.accounting_events(event_type);
CREATE INDEX idx_accounting_events_source ON public.accounting_events(source_table, source_id);

-- 3️⃣ AI Rule Matching Function (multi-condition JSONB)
CREATE OR REPLACE FUNCTION public.match_accounting_rule(
  p_event_type TEXT,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS public.accounting_rules
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  matched_rule accounting_rules;
BEGIN
  SELECT * INTO matched_rule
  FROM accounting_rules
  WHERE event_type = p_event_type
    AND is_active = true
    AND (
      conditions = '{}'::jsonb
      OR conditions IS NULL
      OR conditions <@ p_metadata
    )
  ORDER BY priority ASC
  LIMIT 1;

  RETURN matched_rule;
END;
$$;

-- 4️⃣ Event → Journal Generator (idempotent, with audit trail)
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
  -- Lock the event
  SELECT * INTO evt
  FROM accounting_events
  WHERE id = p_event_id
  FOR UPDATE;

  IF evt IS NULL THEN
    RAISE EXCEPTION 'Accounting event not found: %', p_event_id;
  END IF;
  IF evt.status = 'processed' THEN
    RETURN evt.journal_entry_id;
  END IF;

  -- Match rule
  SELECT * INTO rule
  FROM match_accounting_rule(evt.event_type, evt.metadata);

  IF rule.id IS NULL THEN
    UPDATE accounting_events
    SET status = 'skipped', error_message = 'No matching rule', processed_at = now()
    WHERE id = p_event_id;
    RETURN NULL;
  END IF;

  -- Resolve accounts
  SELECT id INTO debit_account_id FROM ledger_accounts WHERE code = rule.debit_account_code;
  SELECT id INTO credit_account_id FROM ledger_accounts WHERE code = rule.credit_account_code;

  IF debit_account_id IS NULL OR credit_account_id IS NULL THEN
    UPDATE accounting_events
    SET status = 'failed', error_message = 'Ledger account not found', processed_at = now()
    WHERE id = p_event_id;
    RETURN NULL;
  END IF;

  -- Create journal entry
  INSERT INTO journal_entries (reference, description, currency, created_by)
  VALUES (
    COALESCE(evt.source_table, evt.event_type) || '-' || COALESCE(evt.source_id, evt.id::text),
    COALESCE(rule.description_template, evt.event_type),
    evt.currency,
    evt.created_by
  ) RETURNING id INTO entry_id;

  -- Debit line
  INSERT INTO journal_lines (journal_entry_id, ledger_account_id, description, debit, credit)
  VALUES (entry_id, debit_account_id, rule.description_template, evt.amount, 0);

  -- Credit line
  INSERT INTO journal_lines (journal_entry_id, ledger_account_id, description, debit, credit)
  VALUES (entry_id, credit_account_id, rule.description_template, 0, evt.amount);

  -- Auto-post if rule says so
  IF rule.auto_post = true THEN
    PERFORM post_journal_entry(entry_id);
  END IF;

  -- Update event
  UPDATE accounting_events
  SET status = 'processed',
      rule_id = rule.id,
      journal_entry_id = entry_id,
      processed_at = now()
  WHERE id = p_event_id;

  RETURN entry_id;
END;
$$;

REVOKE ALL ON FUNCTION public.process_accounting_event(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_accounting_event(UUID) TO authenticated;

-- 5️⃣ Convenience: fire-and-forget event creator
CREATE OR REPLACE FUNCTION public.create_accounting_event(
  p_event_type TEXT,
  p_amount NUMERIC,
  p_currency TEXT DEFAULT 'HUF',
  p_source_table TEXT DEFAULT NULL,
  p_source_id TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}',
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  event_id UUID;
BEGIN
  -- Idempotency check
  IF p_idempotency_key IS NOT NULL THEN
    SELECT id INTO event_id
    FROM accounting_events
    WHERE idempotency_key = p_idempotency_key;
    IF event_id IS NOT NULL THEN
      RETURN event_id;
    END IF;
  END IF;

  INSERT INTO accounting_events (
    event_type, amount, currency, source_table, source_id,
    metadata, created_by, idempotency_key
  ) VALUES (
    p_event_type, p_amount, p_currency, p_source_table, p_source_id,
    p_metadata, auth.uid(), p_idempotency_key
  ) RETURNING id INTO event_id;

  -- Auto-process
  PERFORM process_accounting_event(event_id);

  RETURN event_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_accounting_event(TEXT, NUMERIC, TEXT, TEXT, TEXT, JSONB, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_accounting_event(TEXT, NUMERIC, TEXT, TEXT, TEXT, JSONB, TEXT) TO authenticated;

-- 6️⃣ RLS
ALTER TABLE public.accounting_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounting_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounting_rules FORCE ROW LEVEL SECURITY;
ALTER TABLE public.accounting_events FORCE ROW LEVEL SECURITY;

-- Rules: admin read, super_admin manage
CREATE POLICY "admin_select_rules" ON public.accounting_rules
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "super_admin_insert_rules" ON public.accounting_rules
FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "super_admin_update_rules" ON public.accounting_rules
FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "no_delete_rules" ON public.accounting_rules
FOR DELETE TO authenticated USING (false);

-- Events: admin + accountant read, super_admin + accountant write
CREATE POLICY "admin_select_events" ON public.accounting_events
FOR SELECT TO authenticated USING (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant')
);

CREATE POLICY "accountant_insert_events" ON public.accounting_events
FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'accountant')
);

CREATE POLICY "no_update_events" ON public.accounting_events
FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "no_delete_events" ON public.accounting_events
FOR DELETE TO authenticated USING (false);

-- 7️⃣ Seed standard accounting rules
INSERT INTO public.accounting_rules (name, event_type, debit_account_code, credit_account_code, description_template, auto_post, priority) VALUES
  ('Előfizetési befizetés', 'subscription_payment', '1010', '4100', 'Előfizetési díj befizetés', true, 10),
  ('Partner kifizetés', 'partner_payout', '5200', '1010', 'Partner jutalék kifizetés', true, 10),
  ('Platform jutalék', 'platform_commission', '1010', '4200', 'Platform jutalék bevétel', true, 10),
  ('Vevő számla kiállítás', 'invoice_issued', '1100', '4000', 'Számla kiállítás - vevőkövetelés', false, 20),
  ('Vevő befizetés', 'invoice_paid', '1010', '1100', 'Vevő befizetés - követelés rendezés', true, 10),
  ('Működési költség', 'operational_expense', '5100', '1010', 'Platform működési költség', false, 50);
