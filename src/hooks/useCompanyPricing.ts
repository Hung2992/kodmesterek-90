import { useMemo } from 'react';
import { useCompanyProfile, useCompanyBankAccounts, useCompanyDocuments } from './useCompany';

// =====================================================
// PRICING TIERS CONFIGURATION
// =====================================================
export type CompanyTier = 'starter' | 'professional' | 'enterprise';

export interface TierLimits {
  maxBankAccounts: number;
  maxDocuments: number;
  verificationIncluded: boolean;
  prioritySupport: boolean;
  complianceExports: boolean;
  apiAccess: boolean;
  customIntegrations: boolean;
  auditLogs: boolean;
  whiteLabel: boolean;
}

export const TIER_LIMITS: Record<CompanyTier, TierLimits> = {
  starter: {
    maxBankAccounts: 1,
    maxDocuments: 5,
    verificationIncluded: false,
    prioritySupport: false,
    complianceExports: false,
    apiAccess: false,
    customIntegrations: false,
    auditLogs: false,
    whiteLabel: false,
  },
  professional: {
    maxBankAccounts: 5,
    maxDocuments: 25,
    verificationIncluded: true,
    prioritySupport: true,
    complianceExports: true,
    apiAccess: true,
    customIntegrations: false,
    auditLogs: true,
    whiteLabel: false,
  },
  enterprise: {
    maxBankAccounts: Infinity,
    maxDocuments: Infinity,
    verificationIncluded: true,
    prioritySupport: true,
    complianceExports: true,
    apiAccess: true,
    customIntegrations: true,
    auditLogs: true,
    whiteLabel: true,
  },
};

export const TIER_PRICING: Record<CompanyTier, { monthly: number; yearly: number; currency: string }> = {
  starter: { monthly: 0, yearly: 0, currency: 'EUR' },
  professional: { monthly: 99, yearly: 990, currency: 'EUR' },
  enterprise: { monthly: 499, yearly: 4990, currency: 'EUR' },
};

export const TIER_LABELS: Record<CompanyTier, string> = {
  starter: 'Starter (Ingyenes)',
  professional: 'Professional',
  enterprise: 'Enterprise',
};

// =====================================================
// FEATURE FLAGS FOR COMPANY MODULE
// =====================================================
export interface CompanyFeatureFlags {
  canAddBankAccount: boolean;
  canUploadDocument: boolean;
  canRequestVerification: boolean;
  canExportCompliance: boolean;
  canAccessApi: boolean;
  hasReachedBankAccountLimit: boolean;
  hasReachedDocumentLimit: boolean;
  remainingBankAccounts: number;
  remainingDocuments: number;
}

// =====================================================
// COMPANY PRICING HOOK
// =====================================================
export function useCompanyPricing() {
  const { data: company } = useCompanyProfile();
  const { data: bankAccounts } = useCompanyBankAccounts(company?.id);
  const { data: documents } = useCompanyDocuments(company?.id);

  // For now, default to starter tier - in production this would come from subscription
  const currentTier: CompanyTier = 'starter';
  const limits = TIER_LIMITS[currentTier];

  const featureFlags = useMemo<CompanyFeatureFlags>(() => {
    const bankAccountCount = bankAccounts?.length ?? 0;
    const documentCount = documents?.length ?? 0;

    const hasReachedBankAccountLimit = bankAccountCount >= limits.maxBankAccounts;
    const hasReachedDocumentLimit = documentCount >= limits.maxDocuments;

    return {
      canAddBankAccount: !hasReachedBankAccountLimit,
      canUploadDocument: !hasReachedDocumentLimit,
      canRequestVerification: limits.verificationIncluded || (company?.onboarding_completed ?? false),
      canExportCompliance: limits.complianceExports,
      canAccessApi: limits.apiAccess,
      hasReachedBankAccountLimit,
      hasReachedDocumentLimit,
      remainingBankAccounts: Math.max(0, limits.maxBankAccounts - bankAccountCount),
      remainingDocuments: Math.max(0, limits.maxDocuments - documentCount),
    };
  }, [bankAccounts, documents, limits, company?.onboarding_completed]);

  const upgradeRequired = (feature: keyof TierLimits): CompanyTier | null => {
    if (limits[feature]) return null;
    
    // Find the lowest tier that has this feature
    const tiers: CompanyTier[] = ['starter', 'professional', 'enterprise'];
    for (const tier of tiers) {
      if (TIER_LIMITS[tier][feature]) {
        return tier;
      }
    }
    return null;
  };

  return {
    currentTier,
    limits,
    featureFlags,
    pricing: TIER_PRICING[currentTier],
    upgradeRequired,
    tierLabel: TIER_LABELS[currentTier],
  };
}

// =====================================================
// HELPER: Check if field should be locked after verification
// =====================================================
export function isFieldLockedAfterOnboarding(
  fieldName: string,
  isOnboardingCompleted: boolean
): boolean {
  // These fields become read-only after onboarding is completed
  // User must request re-verification to change them
  const lockedFields = [
    'legal_name',
    'tax_number',
    'eu_vat_number',
    'registration_number',
    'company_type',
  ];

  return isOnboardingCompleted && lockedFields.includes(fieldName);
}

export const LOCKED_FIELDS_AFTER_ONBOARDING = [
  'legal_name',
  'tax_number',
  'eu_vat_number',
  'registration_number',
  'company_type',
] as const;
