
import { LicenseData, LicenseStatus } from './types';

export interface LicenseFormInput {
  owner: string;
  durationMonths: number;
  level: 'basic' | 'pro' | 'enterprise';
}

export interface LicenseListItem extends LicenseData {
  level?: string;
}

// Mock storage for licenses
let mockLicenses: LicenseListItem[] = [
  {
    id: '1',
    owner: 'zoltan@lovable.dev',
    issuedAt: '2025-01-01T00:00:00Z',
    expiresAt: '2026-01-01T00:00:00Z',
    token: 'abc123...xyz789',
    status: 'valid',
    level: 'pro'
  },
  {
    id: '2',
    owner: 'demo@lovable.dev',
    issuedAt: '2023-01-01T00:00:00Z',
    expiresAt: '2023-12-31T23:59:59Z',
    token: 'qwerty...uiop123',
    status: 'expired',
    level: 'basic'
  }
];

/**
 * Token generálás mock implementáció
 */
function generateMockToken(owner: string): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 15);
  const salt = 'qbank-shield-2025';
  
  // Simple hash-like generation (production esetén crypto használandó)
  const combined = `${owner}-${timestamp}-${random}-${salt}`;
  const hash = btoa(combined).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
  
  return `qbs_${hash}`;
}

/**
 * Token részleges megjelenítése biztonsági okokból
 */
export function truncateToken(token: string): string {
  if (token.length <= 10) return token;
  return `${token.substring(0, 6)}...${token.substring(token.length - 6)}`;
}

/**
 * Új licenc létrehozása
 */
export async function createLicense(data: LicenseFormInput): Promise<LicenseData> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + data.durationMonths * 30 * 24 * 60 * 60 * 1000);
  
  const newLicense: LicenseListItem = {
    id: crypto.randomUUID(),
    owner: data.owner,
    issuedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    token: generateMockToken(data.owner),
    status: 'valid',
    level: data.level
  };
  
  // Mock delay for realism
  await new Promise(resolve => setTimeout(resolve, 500));
  
  mockLicenses.unshift(newLicense);
  
  console.log('🆕 New license created:', {
    owner: newLicense.owner,
    token: truncateToken(newLicense.token),
    level: newLicense.level
  });
  
  return newLicense;
}

/**
 * Összes licenc lekérése
 */
export async function getAllLicenses(): Promise<LicenseListItem[]> {
  // Mock delay
  await new Promise(resolve => setTimeout(resolve, 200));
  
  // Update statuses based on expiration
  const updatedLicenses = mockLicenses.map(license => ({
    ...license,
    status: new Date(license.expiresAt) < new Date() ? 'expired' as LicenseStatus : license.status
  }));
  
  return updatedLicenses;
}

/**
 * Licenc törlése
 */
export async function revokeLicense(licenseId: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const licenseIndex = mockLicenses.findIndex(l => l.id === licenseId);
  if (licenseIndex !== -1) {
    mockLicenses[licenseIndex].status = 'invalid';
    console.log('🚫 License revoked:', licenseId);
  }
}

/**
 * Licenc státusz frissítése
 */
export async function updateLicenseStatus(licenseId: string, status: LicenseStatus): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const licenseIndex = mockLicenses.findIndex(l => l.id === licenseId);
  if (licenseIndex !== -1) {
    mockLicenses[licenseIndex].status = status;
    console.log('🔄 License status updated:', { licenseId, status });
  }
}
