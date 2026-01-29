import { z } from 'zod';

// =====================================================
// COMPANY TYPE ENUM
// =====================================================
export const CompanyTypeEnum = z.enum(['kft', 'zrt', 'bt', 'ev', 'nyrt', 'other']);
export type CompanyType = z.infer<typeof CompanyTypeEnum>;

export const COMPANY_TYPE_LABELS: Record<CompanyType, string> = {
  kft: 'Korlátolt Felelősségű Társaság (Kft.)',
  zrt: 'Zártkörűen Működő Részvénytársaság (Zrt.)',
  bt: 'Betéti Társaság (Bt.)',
  ev: 'Egyéni Vállalkozó (EV)',
  nyrt: 'Nyilvánosan Működő Részvénytársaság (Nyrt.)',
  other: 'Egyéb',
};

// =====================================================
// DOCUMENT TYPE ENUM
// =====================================================
export const DocumentTypeEnum = z.enum([
  'company_extract',
  'tax_certificate',
  'bank_statement',
  'id_document',
  'signature_specimen',
  'other',
]);
export type DocumentType = z.infer<typeof DocumentTypeEnum>;

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  company_extract: 'Cégkivonat',
  tax_certificate: 'Adóigazolás',
  bank_statement: 'Bankszámlakivonat',
  id_document: 'Személyi igazolvány',
  signature_specimen: 'Aláírási címpéldány',
  other: 'Egyéb',
};

// =====================================================
// VALIDATION PATTERNS
// =====================================================
const HU_TAX_NUMBER_PATTERN = /^\d{8}-\d-\d{2}$/;
const EU_VAT_PATTERN = /^[A-Z]{2}\d{8,12}$/;
const IBAN_PATTERN = /^[A-Z]{2}\d{2}[A-Z0-9]{4,30}$/;
const SWIFT_BIC_PATTERN = /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/;

// =====================================================
// STEP 1: COMPANY BASIC INFO SCHEMA
// =====================================================
export const CompanyBasicInfoSchema = z.object({
  legal_name: z.string()
    .min(2, 'Cégnév legalább 2 karakter')
    .max(200, 'Cégnév maximum 200 karakter'),
  trade_name: z.string().max(200).optional().nullable(),
  company_type: CompanyTypeEnum,
  tax_number: z.string()
    .regex(HU_TAX_NUMBER_PATTERN, 'Érvényes adószám formátum: 12345678-1-23')
    .optional()
    .nullable()
    .or(z.literal('')),
  eu_vat_number: z.string()
    .regex(EU_VAT_PATTERN, 'Érvényes EU ÁFA szám formátum: HU12345678')
    .optional()
    .nullable()
    .or(z.literal('')),
  registration_number: z.string()
    .max(50, 'Cégjegyzékszám maximum 50 karakter')
    .optional()
    .nullable(),
});

export type CompanyBasicInfo = z.infer<typeof CompanyBasicInfoSchema>;

// =====================================================
// STEP 2: COMPANY ADDRESS SCHEMA
// =====================================================
export const CompanyAddressSchema = z.object({
  headquarters_country: z.string().min(2).max(2).default('HU'),
  headquarters_city: z.string()
    .min(2, 'Város megadása kötelező')
    .max(100, 'Város maximum 100 karakter'),
  headquarters_postal_code: z.string()
    .min(4, 'Irányítószám legalább 4 karakter')
    .max(10, 'Irányítószám maximum 10 karakter'),
  headquarters_address: z.string()
    .min(5, 'Cím legalább 5 karakter')
    .max(300, 'Cím maximum 300 karakter'),
  company_email: z.string()
    .email('Érvényes e-mail cím szükséges')
    .optional()
    .nullable()
    .or(z.literal('')),
  company_phone: z.string()
    .max(20, 'Telefonszám maximum 20 karakter')
    .optional()
    .nullable(),
  website: z.string()
    .url('Érvényes URL szükséges')
    .optional()
    .nullable()
    .or(z.literal('')),
});

export type CompanyAddress = z.infer<typeof CompanyAddressSchema>;

// =====================================================
// STEP 3: LEGAL REPRESENTATIVE SCHEMA
// =====================================================
export const LegalRepresentativeSchema = z.object({
  representative_name: z.string()
    .min(2, 'Név legalább 2 karakter')
    .max(100, 'Név maximum 100 karakter'),
  representative_title: z.string()
    .min(2, 'Beosztás legalább 2 karakter')
    .max(100, 'Beosztás maximum 100 karakter'),
  representative_email: z.string()
    .email('Érvényes e-mail cím szükséges')
    .optional()
    .nullable()
    .or(z.literal('')),
});

export type LegalRepresentative = z.infer<typeof LegalRepresentativeSchema>;

// =====================================================
// STEP 4: BANK ACCOUNT SCHEMA
// =====================================================
export const BankAccountSchema = z.object({
  bank_name: z.string()
    .min(2, 'Bank neve legalább 2 karakter')
    .max(100, 'Bank neve maximum 100 karakter'),
  account_holder_name: z.string()
    .min(2, 'Számlatulajdonos neve legalább 2 karakter')
    .max(200, 'Számlatulajdonos neve maximum 200 karakter'),
  iban: z.string()
    .regex(IBAN_PATTERN, 'Érvényes IBAN formátum szükséges'),
  swift_bic: z.string()
    .regex(SWIFT_BIC_PATTERN, 'Érvényes SWIFT/BIC kód szükséges')
    .optional()
    .nullable()
    .or(z.literal('')),
  currency: z.string().min(3).max(3).default('EUR'),
  is_primary: z.boolean().default(true),
});

export type BankAccount = z.infer<typeof BankAccountSchema>;

// =====================================================
// COMPANY DOCUMENT SCHEMA
// =====================================================
export const CompanyDocumentSchema = z.object({
  document_type: DocumentTypeEnum,
  file_name: z.string().min(1),
  file_path: z.string().min(1),
  file_size: z.number().optional().nullable(),
  mime_type: z.string().optional().nullable(),
  status: z.enum(['pending', 'verified', 'rejected', 'expired']).default('pending'),
  expires_at: z.string().datetime().optional().nullable(),
});

export type CompanyDocument = z.infer<typeof CompanyDocumentSchema>;

// =====================================================
// FULL COMPANY PROFILE SCHEMA
// =====================================================
// Verification status enum
export const VerificationStatusEnum = z.enum(['pending', 'in_review', 'verified', 'rejected']);
export type VerificationStatus = z.infer<typeof VerificationStatusEnum>;

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  pending: 'Ellenőrzésre vár',
  in_review: 'Ellenőrzés alatt',
  verified: 'Hitelesítve',
  rejected: 'Elutasítva',
};

export const CompanyProfileSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  
  // Basic info (Step 1)
  legal_name: z.string(),
  trade_name: z.string().nullable(),
  company_type: CompanyTypeEnum.or(z.string()), // Accept enum or string for DB compatibility
  tax_number: z.string().nullable(),
  eu_vat_number: z.string().nullable(),
  registration_number: z.string().nullable(),
  
  // Address (Step 2)
  headquarters_country: z.string(),
  headquarters_city: z.string().nullable(),
  headquarters_postal_code: z.string().nullable(),
  headquarters_address: z.string().nullable(),
  company_email: z.string().nullable(),
  company_phone: z.string().nullable(),
  website: z.string().nullable(),
  
  // Representative (Step 3)
  representative_name: z.string().nullable(),
  representative_title: z.string().nullable(),
  representative_email: z.string().nullable(),
  
  // Verification
  is_verified: z.boolean(),
  verified_at: z.string().nullable(),
  verified_by: z.string().nullable(),
  verification_method: z.string().nullable(),
  
  // Onboarding
  onboarding_step: z.number(),
  onboarding_completed: z.boolean(),
  onboarding_completed_at: z.string().nullable(),
  
  // Metadata
  created_at: z.string(),
  updated_at: z.string(),
});

export type CompanyProfile = z.infer<typeof CompanyProfileSchema>;

// =====================================================
// COMPANY PROFILE INSERT SCHEMA
// =====================================================
export const CompanyProfileInsertSchema = CompanyBasicInfoSchema
  .merge(CompanyAddressSchema.partial())
  .merge(LegalRepresentativeSchema.partial())
  .extend({
    user_id: z.string().uuid(),
    onboarding_step: z.number().default(1),
    onboarding_completed: z.boolean().default(false),
  });

export type CompanyProfileInsert = z.infer<typeof CompanyProfileInsertSchema>;

// =====================================================
// BANK ACCOUNT DB SCHEMA
// =====================================================
export const BankAccountDbSchema = z.object({
  id: z.string().uuid(),
  company_id: z.string().uuid(),
  bank_name: z.string(),
  account_holder_name: z.string(),
  iban: z.string(),
  swift_bic: z.string().nullable(),
  currency: z.string(),
  is_primary: z.boolean(),
  is_verified: z.boolean(),
  verified_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type BankAccountDb = z.infer<typeof BankAccountDbSchema>;

// =====================================================
// COMPANY DOCUMENT DB SCHEMA
// =====================================================
export const CompanyDocumentDbSchema = z.object({
  id: z.string().uuid(),
  company_id: z.string().uuid(),
  document_type: z.string(),
  file_name: z.string(),
  file_path: z.string(),
  file_size: z.number().nullable(),
  mime_type: z.string().nullable(),
  status: z.string(),
  verified_at: z.string().nullable(),
  verified_by: z.string().nullable(),
  rejection_reason: z.string().nullable(),
  expires_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type CompanyDocumentDb = z.infer<typeof CompanyDocumentDbSchema>;

// =====================================================
// ONBOARDING STEPS CONFIG
// =====================================================
export const ONBOARDING_STEPS = [
  { step: 1, title: 'Cégadatok', description: 'Alapvető cégadatok megadása' },
  { step: 2, title: 'Székhely', description: 'Székhely és elérhetőségek' },
  { step: 3, title: 'Képviselet', description: 'Törvényes képviselő adatai' },
  { step: 4, title: 'Bankszámla', description: 'Bankszámla adatok' },
  { step: 5, title: 'Összegzés', description: 'Adatok ellenőrzése' },
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number]['step'];
