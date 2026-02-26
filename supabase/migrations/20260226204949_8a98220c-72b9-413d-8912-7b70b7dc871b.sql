
-- Update trigger: add FOR UPDATE on previous hash lookup + richer identity context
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

  -- Lock previous hash row to prevent race condition
  SELECT audit_hash, audit_sequence INTO v_prev_hash, v_prev_seq
  FROM public.audit_logs
  WHERE resource_type = 'platform_bank_accounts'
    AND audit_hash IS NOT NULL
  ORDER BY audit_sequence DESC
  LIMIT 1
  FOR UPDATE;

  v_prev_hash := COALESCE(v_prev_hash, 'GENESIS');
  v_audit_id := gen_random_uuid();

  -- Hash with sequence + actor + session context
  v_new_hash := encode(
    sha256(convert_to(
      v_prev_hash || '|' || v_audit_id::text || '|' ||
      COALESCE(v_prev_seq::text, '0') || '|' ||
      v_actor_id::text || '|' ||
      COALESCE(current_setting('request.headers', true)::json->>'x-forwarded-for', 'unknown') || '|' ||
      COALESCE(OLD.iban,'') || '→' || COALESCE(NEW.iban,'') || '|' ||
      COALESCE(OLD.swift_bic,'') || '→' || COALESCE(NEW.swift_bic,''),
      'UTF8'
    )),
    'hex'
  );

  INSERT INTO public.audit_logs (
    id, user_id, action, resource_type, resource_id,
    old_values, new_values, success,
    audit_hash, previous_audit_hash,
    ip_address, user_agent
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
    v_prev_hash,
    COALESCE(current_setting('request.headers', true)::json->>'x-forwarded-for', 'unknown')::inet,
    COALESCE(current_setting('request.headers', true)::json->>'user-agent', 'unknown')
  );

  RETURN NEW;

EXCEPTION WHEN OTHERS THEN
  RAISE EXCEPTION 'Treasury update blocked: audit log write failed — %', SQLERRM;
END;
$$;
