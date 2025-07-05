
export type LicenseStatus = 'valid' | 'invalid' | 'expired' | 'pending';

export interface LicenseData {
  id: string;
  owner: string;
  issuedAt: string;
  expiresAt: string;
  token: string;
  status: LicenseStatus;
}

export interface LicenseValidationResult {
  status: LicenseStatus;
  data?: LicenseData;
  error?: string;
}
