
-- 1. Normalize IBAN: remove spaces
UPDATE public.platform_bank_accounts
SET iban = REPLACE(iban, ' ', '')
WHERE iban IS NOT NULL AND iban LIKE '% %';

-- 2. Add IBAN format validation constraint
ALTER TABLE public.platform_bank_accounts
ADD CONSTRAINT platform_bank_accounts_iban_format
CHECK (iban IS NULL OR iban ~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{10,30}$');

-- 3. Add updated_by column if not exists
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'platform_bank_accounts' 
    AND column_name = 'updated_by'
  ) THEN
    ALTER TABLE public.platform_bank_accounts ADD COLUMN updated_by UUID;
  END IF;
END $$;

-- 4. Audit trigger: auto-set updated_by + log changes
CREATE OR REPLACE FUNCTION public.audit_platform_bank_account_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_by := auth.uid();
  NEW.updated_at := now();
  
  -- Log to audit_logs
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
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_platform_bank_account ON public.platform_bank_accounts;
CREATE TRIGGER trg_audit_platform_bank_account
  BEFORE UPDATE ON public.platform_bank_accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_platform_bank_account_update();
