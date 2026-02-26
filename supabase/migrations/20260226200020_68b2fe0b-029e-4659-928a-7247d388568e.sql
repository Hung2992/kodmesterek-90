
-- 1️⃣ Audit mezők FK referencia
ALTER TABLE public.platform_bank_accounts
  ADD CONSTRAINT platform_bank_accounts_created_by_fkey
    FOREIGN KEY (created_by) REFERENCES auth.users(id),
  ADD CONSTRAINT platform_bank_accounts_updated_by_fkey
    FOREIGN KEY (updated_by) REFERENCES auth.users(id);

-- 2️⃣ Primary csak aktív lehet constraint
ALTER TABLE public.platform_bank_accounts
  ADD CONSTRAINT primary_must_be_active
  CHECK (NOT is_primary OR is_active);

-- 3️⃣ Masking function fix – IBAN/edge-case safe
CREATE OR REPLACE FUNCTION public.masked_account_number(full_number TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN length(full_number) >= 10
      THEN substring(full_number FROM 1 FOR 4)
           || '****'
           || substring(full_number FROM length(full_number)-3 FOR 4)
    ELSE '****'
  END;
$$;

-- 4️⃣ Index a has_role() teljesítményhez
CREATE INDEX IF NOT EXISTS idx_user_roles_user_role
  ON public.user_roles(user_id, role);

-- 5️⃣ Immutable mezők védelme – account_number és bank_name nem módosítható
CREATE OR REPLACE FUNCTION public.protect_immutable_bank_fields()
RETURNS trigger AS $$
BEGIN
  IF OLD.account_number IS DISTINCT FROM NEW.account_number THEN
    RAISE EXCEPTION 'Account number cannot be modified after creation';
  END IF;
  IF OLD.bank_name IS DISTINCT FROM NEW.bank_name THEN
    RAISE EXCEPTION 'Bank name cannot be modified after creation';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER protect_immutable_fields
BEFORE UPDATE ON public.platform_bank_accounts
FOR EACH ROW
EXECUTE FUNCTION public.protect_immutable_bank_fields();
