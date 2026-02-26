
-- 1. Add deterministic audit sequence
ALTER TABLE public.audit_logs 
  ADD COLUMN IF NOT EXISTS audit_sequence BIGINT GENERATED ALWAYS AS IDENTITY;

-- 2. Index for sequence-based chain lookups
CREATE INDEX IF NOT EXISTS idx_audit_logs_sequence 
  ON public.audit_logs (resource_type, audit_sequence DESC);

-- 3. Update trigger: use sequence instead of now() in hash
CREATE OR REPLACE FUNCTION public.audit_platform_bank_account_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_id UUID;
  v_prev_hash TEXT;
  v_new_hash TEXT;
  v_audit_id UUID;
  v_prev_seq BIGINT;
BEGIN
  v_actor_id := COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid);
  NEW.updated_by := v_actor_id;
  NEW.updated_at := now();

  -- Get previous audit hash by sequence (deterministic)
  SELECT audit_hash, audit_sequence INTO v_prev_hash, v_prev_seq
  FROM public.audit_logs
  WHERE resource_type = 'platform_bank_accounts'
    AND audit_hash IS NOT NULL
  ORDER BY audit_sequence DESC
  LIMIT 1;

  v_prev_hash := COALESCE(v_prev_hash, 'GENESIS');
  v_audit_id := gen_random_uuid();

  -- Compute hash using sequence (not timestamp) for determinism
  v_new_hash := encode(
    sha256(convert_to(
      v_prev_hash || '|' || v_audit_id::text || '|' ||
      COALESCE(v_prev_seq::text, '0') || '|' ||
      v_actor_id::text || '|' ||
      COALESCE(OLD.iban,'') || '→' || COALESCE(NEW.iban,'') || '|' ||
      COALESCE(OLD.swift_bic,'') || '→' || COALESCE(NEW.swift_bic,''),
      'UTF8'
    )),
    'hex'
  );

  INSERT INTO public.audit_logs (
    id, user_id, action, resource_type, resource_id,
    old_values, new_values, success,
    audit_hash, previous_audit_hash
  ) VALUES (
    v_audit_id,
    v_actor_id,
    'update',
    'platform_bank_accounts',
    NEW.id,
    jsonb_build_object('iban', OLD.iban, 'swift_bic', OLD.swift_bic, 'is_active', OLD.is_active),
    jsonb_build_object('iban', NEW.iban, 'swift_bic', NEW.swift_bic, 'is_active', NEW.is_active),
    true,
    v_new_hash,
    v_prev_hash
  );

  RETURN NEW;

EXCEPTION WHEN OTHERS THEN
  RAISE EXCEPTION 'Treasury update blocked: audit log write failed — %', SQLERRM;
END;
$$;
