
-- Platform saját bankszámlái (ahol a pénzügyi tranzakciók futnak)
CREATE TABLE public.platform_bank_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  account_type TEXT NOT NULL CHECK (account_type IN ('personal', 'company', 'both')),
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  iban TEXT,
  swift_bic TEXT,
  account_holder_name TEXT NOT NULL,
  currency TEXT[] NOT NULL DEFAULT '{HUF}',
  is_primary BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS: csak admin olvashatja/módosíthatja
ALTER TABLE public.platform_bank_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can view platform bank accounts"
  ON public.platform_bank_accounts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Only super_admins can manage platform bank accounts"
  ON public.platform_bank_accounts FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'super_admin'
    )
  );

-- Timestamp trigger
CREATE TRIGGER update_platform_bank_accounts_updated_at
  BEFORE UPDATE ON public.platform_bank_accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Bázis bankszámla beszúrása
INSERT INTO public.platform_bank_accounts (
  account_type, bank_name, account_number, account_holder_name, currency, is_primary, notes
) VALUES (
  'both',
  'OTP Bank',
  '11773360-02884015',
  'Platform Bázis Számla',
  '{HUF,EUR}',
  true,
  'Fő platform bankszámla - minden pénzügyi tranzakció bázisa'
);
