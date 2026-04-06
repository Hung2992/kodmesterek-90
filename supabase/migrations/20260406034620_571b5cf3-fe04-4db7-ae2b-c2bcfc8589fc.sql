
-- Payment events log table
CREATE TABLE IF NOT EXISTS public.payment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'mock',
  payment_intent_id TEXT,
  amount NUMERIC(18,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'HUF',
  status TEXT NOT NULL DEFAULT 'pending',
  method TEXT,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  idempotency_key TEXT UNIQUE,
  ip_address TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payment_events_user ON public.payment_events(user_id);
CREATE INDEX idx_payment_events_status ON public.payment_events(status);
CREATE INDEX idx_payment_events_provider ON public.payment_events(provider);
CREATE INDEX idx_payment_events_created ON public.payment_events(created_at DESC);

ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payment events"
  ON public.payment_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payment events"
  ON public.payment_events FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Payment audit trail (immutable)
CREATE TABLE IF NOT EXISTS public.payment_audit_trail (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_event_id UUID REFERENCES public.payment_events(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reason TEXT,
  provider TEXT,
  amount NUMERIC(18,2),
  currency TEXT,
  audit_hash TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payment_audit_event ON public.payment_audit_trail(payment_event_id);
CREATE INDEX idx_payment_audit_user ON public.payment_audit_trail(user_id);

ALTER TABLE public.payment_audit_trail ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payment audit"
  ON public.payment_audit_trail FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert audit entries"
  ON public.payment_audit_trail FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Immutability: no UPDATE or DELETE allowed
CREATE POLICY "Audit trail is immutable - no updates"
  ON public.payment_audit_trail FOR UPDATE
  TO authenticated
  USING (false);

CREATE POLICY "Audit trail is immutable - no deletes"
  ON public.payment_audit_trail FOR DELETE
  TO authenticated
  USING (false);
