
-- 1. Audit log indexes for scaling
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON public.audit_logs (resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);

-- 2. FORCE RLS on platform_bank_accounts
ALTER TABLE public.platform_bank_accounts FORCE ROW LEVEL SECURITY;

-- 3. Harden audit trigger: if audit insert fails, block the update
CREATE OR REPLACE FUNCTION public.audit_platform_bank_account_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_by := auth.uid();
  NEW.updated_at := now();

  -- Audit log insert — if this fails, the entire UPDATE is rolled back
  INSERT INTO public.audit_logs (
    user_id, action, resource_type, resource_id,
    old_values, new_values, success
  ) VALUES (
    auth.uid(),
    'update',
    'platform_bank_accounts',
    NEW.id,
    jsonb_build_object('iban', OLD.iban, 'swift_bic', OLD.swift_bic, 'is_active', OLD.is_active),
    jsonb_build_object('iban', NEW.iban, 'swift_bic', NEW.swift_bic, 'is_active', NEW.is_active),
    true
  );

  -- If we reach here, audit succeeded → allow update
  RETURN NEW;
  
EXCEPTION WHEN OTHERS THEN
  RAISE EXCEPTION 'Treasury update blocked: audit log write failed — %', SQLERRM;
END;
$$;
