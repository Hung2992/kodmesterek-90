
-- 1️⃣ Currency normalization table
CREATE TABLE public.platform_bank_account_currencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_account_id UUID NOT NULL REFERENCES public.platform_bank_accounts(id) ON DELETE CASCADE,
  currency_code TEXT NOT NULL CHECK (currency_code IN ('HUF','EUR','USD','GBP','CHF')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(bank_account_id, currency_code)
);

-- Migrate existing currency data
INSERT INTO public.platform_bank_account_currencies (bank_account_id, currency_code)
SELECT id, unnest(currency) FROM public.platform_bank_accounts;

-- 2️⃣ Unique constraint: only one primary account
CREATE UNIQUE INDEX one_primary_account
ON public.platform_bank_accounts (is_primary)
WHERE is_primary = true;

-- 3️⃣ Add account_number uniqueness
ALTER TABLE public.platform_bank_accounts
  ADD CONSTRAINT platform_bank_accounts_account_number_unique UNIQUE (account_number);

-- 4️⃣ Add audit columns
ALTER TABLE public.platform_bank_accounts
  ADD COLUMN created_by UUID,
  ADD COLUMN updated_by UUID;

-- 5️⃣ Performance indexes
CREATE INDEX idx_platform_bank_accounts_active ON public.platform_bank_accounts(is_active);
CREATE INDEX idx_platform_bank_accounts_type ON public.platform_bank_accounts(account_type);

-- 6️⃣ Prevent primary account deactivation trigger
CREATE OR REPLACE FUNCTION public.prevent_primary_deactivation()
RETURNS trigger AS $$
BEGIN
  IF OLD.is_primary = true AND NEW.is_active = false THEN
    RAISE EXCEPTION 'Primary account cannot be deactivated. Remove primary flag first.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER protect_primary_account
BEFORE UPDATE ON public.platform_bank_accounts
FOR EACH ROW
EXECUTE FUNCTION public.prevent_primary_deactivation();

-- 7️⃣ Prevent DELETE (soft delete only)
CREATE OR REPLACE FUNCTION public.prevent_bank_account_delete()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Bank accounts cannot be deleted. Set is_active = false instead.';
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER no_delete_bank_accounts
BEFORE DELETE ON public.platform_bank_accounts
FOR EACH ROW
EXECUTE FUNCTION public.prevent_bank_account_delete();

-- 8️⃣ Auto-fill updated_by trigger
CREATE OR REPLACE FUNCTION public.set_bank_account_audit_fields()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.created_by = auth.uid();
    NEW.updated_by = auth.uid();
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.updated_by = auth.uid();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER set_audit_fields_bank_accounts
BEFORE INSERT OR UPDATE ON public.platform_bank_accounts
FOR EACH ROW
EXECUTE FUNCTION public.set_bank_account_audit_fields();

-- 9️⃣ Replace broad RLS with granular per-operation policies
DROP POLICY IF EXISTS "Admins can view platform bank accounts" ON public.platform_bank_accounts;
DROP POLICY IF EXISTS "Super admins can manage platform bank accounts" ON public.platform_bank_accounts;

-- SELECT: admin + super_admin
CREATE POLICY "admin_select_bank_accounts"
ON public.platform_bank_accounts FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin')
);

-- INSERT: super_admin only
CREATE POLICY "super_admin_insert_bank_accounts"
ON public.platform_bank_accounts FOR INSERT TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'super_admin')
);

-- UPDATE: super_admin only
CREATE POLICY "super_admin_update_bank_accounts"
ON public.platform_bank_accounts FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

-- DELETE blocked by trigger, but also block via RLS
CREATE POLICY "no_delete_bank_accounts"
ON public.platform_bank_accounts FOR DELETE TO authenticated
USING (false);

-- 🔟 RLS for currency table
ALTER TABLE public.platform_bank_account_currencies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_select_currencies"
ON public.platform_bank_account_currencies FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin')
);

CREATE POLICY "super_admin_insert_currencies"
ON public.platform_bank_account_currencies FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "super_admin_update_currencies"
ON public.platform_bank_account_currencies FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "super_admin_delete_currencies"
ON public.platform_bank_account_currencies FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'));

-- 1️⃣1️⃣ Account number masking function (for frontend queries)
CREATE OR REPLACE FUNCTION public.masked_account_number(full_number TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT LEFT(full_number, 8) || '-******' || RIGHT(full_number, 2);
$$;
