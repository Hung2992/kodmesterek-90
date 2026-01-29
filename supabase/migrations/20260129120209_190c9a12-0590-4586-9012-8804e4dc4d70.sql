-- =====================================================
-- COMPANY PROFILES - Core company data
-- =====================================================
CREATE TABLE public.company_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Basic company info
  legal_name TEXT NOT NULL,
  trade_name TEXT,
  company_type TEXT NOT NULL DEFAULT 'kft', -- kft, zrt, bt, ev, nyrt
  tax_number TEXT, -- Adószám (HU format: 12345678-1-23)
  eu_vat_number TEXT, -- EU VAT (HU12345678)
  registration_number TEXT, -- Cégjegyzékszám
  
  -- Address
  headquarters_country TEXT NOT NULL DEFAULT 'HU',
  headquarters_city TEXT,
  headquarters_postal_code TEXT,
  headquarters_address TEXT,
  
  -- Contact
  company_email TEXT,
  company_phone TEXT,
  website TEXT,
  
  -- Legal representation
  representative_name TEXT,
  representative_title TEXT, -- ügyvezető, cégvezető, etc.
  representative_email TEXT,
  
  -- Status & Verification
  is_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES auth.users(id),
  verification_method TEXT, -- manual, automated, third_party
  
  -- Onboarding tracking
  onboarding_step INTEGER DEFAULT 1,
  onboarding_completed BOOLEAN DEFAULT false,
  onboarding_completed_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  CONSTRAINT unique_user_company UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.company_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own company"
  ON public.company_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own company"
  ON public.company_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own company"
  ON public.company_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own company"
  ON public.company_profiles FOR DELETE
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_company_profiles_user ON public.company_profiles(user_id);
CREATE INDEX idx_company_profiles_tax ON public.company_profiles(tax_number);

-- Updated at trigger
CREATE TRIGGER update_company_profiles_updated_at
  BEFORE UPDATE ON public.company_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- COMPANY BANK ACCOUNTS - Sensitive financial data
-- =====================================================
CREATE TABLE public.company_bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.company_profiles(id) ON DELETE CASCADE,
  
  -- Bank details
  bank_name TEXT NOT NULL,
  account_holder_name TEXT NOT NULL,
  iban TEXT NOT NULL,
  swift_bic TEXT,
  
  -- Account metadata
  currency TEXT DEFAULT 'EUR',
  is_primary BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.company_bank_accounts ENABLE ROW LEVEL SECURITY;

-- RLS Policies (through company ownership)
CREATE POLICY "Users can view own bank accounts"
  ON public.company_bank_accounts FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.company_profiles 
    WHERE id = company_bank_accounts.company_id 
    AND user_id = auth.uid()
  ));

CREATE POLICY "Users can create own bank accounts"
  ON public.company_bank_accounts FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.company_profiles 
    WHERE id = company_bank_accounts.company_id 
    AND user_id = auth.uid()
  ));

CREATE POLICY "Users can update own bank accounts"
  ON public.company_bank_accounts FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.company_profiles 
    WHERE id = company_bank_accounts.company_id 
    AND user_id = auth.uid()
  ));

CREATE POLICY "Users can delete own bank accounts"
  ON public.company_bank_accounts FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.company_profiles 
    WHERE id = company_bank_accounts.company_id 
    AND user_id = auth.uid()
  ));

-- Indexes
CREATE INDEX idx_bank_accounts_company ON public.company_bank_accounts(company_id);

-- Only one primary account per company
CREATE UNIQUE INDEX idx_bank_accounts_primary 
  ON public.company_bank_accounts(company_id) 
  WHERE is_primary = true;

-- Updated at trigger
CREATE TRIGGER update_bank_accounts_updated_at
  BEFORE UPDATE ON public.company_bank_accounts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- COMPANY DOCUMENTS - Compliance documents
-- =====================================================
CREATE TABLE public.company_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.company_profiles(id) ON DELETE CASCADE,
  
  -- Document info
  document_type TEXT NOT NULL, -- company_extract, tax_certificate, bank_statement, id_document
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  
  -- Status
  status TEXT DEFAULT 'pending', -- pending, verified, rejected, expired
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES auth.users(id),
  rejection_reason TEXT,
  expires_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.company_documents ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own documents"
  ON public.company_documents FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.company_profiles 
    WHERE id = company_documents.company_id 
    AND user_id = auth.uid()
  ));

CREATE POLICY "Users can create own documents"
  ON public.company_documents FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.company_profiles 
    WHERE id = company_documents.company_id 
    AND user_id = auth.uid()
  ));

CREATE POLICY "Users can update own documents"
  ON public.company_documents FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.company_profiles 
    WHERE id = company_documents.company_id 
    AND user_id = auth.uid()
  ));

CREATE POLICY "Users can delete own documents"
  ON public.company_documents FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.company_profiles 
    WHERE id = company_documents.company_id 
    AND user_id = auth.uid()
  ));

-- Indexes
CREATE INDEX idx_company_documents_company ON public.company_documents(company_id);
CREATE INDEX idx_company_documents_type ON public.company_documents(document_type);
CREATE INDEX idx_company_documents_status ON public.company_documents(status);