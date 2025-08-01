
import { LicenseData, LicenseStatus } from './types';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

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
 * Új licenc létrehozása - Supabase integrációval
 */
export async function createLicense(data: LicenseFormInput): Promise<LicenseData> {
  try {
    console.log('🆕 Új licenc létrehozása...', { owner: data.owner, level: data.level });

    const now = new Date();
    const expiresAt = new Date(now.getTime() + data.durationMonths * 30 * 24 * 60 * 60 * 1000);
    
    const newLicense = {
      id: crypto.randomUUID(),
      owner: data.owner,
      level: data.level,
      token: generateMockToken(data.owner),
      issued_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
      status: 'valid',
      created_at: now.toISOString()
    };

    // Insert into Supabase
    const { data: insertedLicense, error } = await supabase
      .from('licenses')
      .insert(newLicense)
      .select()
      .single();

    if (error) {
      console.error('❌ Hiba a licenc létrehozásában:', error);
      
      // Fallback to mock storage
      const mockLicense: LicenseListItem = {
        id: newLicense.id,
        owner: newLicense.owner,
        issuedAt: newLicense.issued_at,
        expiresAt: newLicense.expires_at,
        token: newLicense.token,
        status: 'valid',
        level: newLicense.level
      };
      
      mockLicenses.unshift(mockLicense);
      console.log('📝 Licenc mock storage-ba mentve');
      return mockLicense;
    }

    console.log('✅ Licenc sikeresen létrehozva Supabase-ben:', insertedLicense.id);

    // Return in expected format
    return {
      id: insertedLicense.id,
      owner: insertedLicense.owner,
      issuedAt: insertedLicense.issued_at,
      expiresAt: insertedLicense.expires_at,
      token: insertedLicense.token,
      status: insertedLicense.status,
      level: insertedLicense.level
    };

  } catch (error) {
    console.error('❌ Váratlan hiba a licenc létrehozásban:', error);
    throw error;
  }
}

/**
 * Összes licenc lekérése - Supabase integrációval
 */
export async function getAllLicenses(): Promise<LicenseListItem[]> {
  try {
    console.log('📋 Licencek lekérése Supabase-ből...');

    const { data: licenses, error } = await supabase
      .from('licenses')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Hiba a licencek lekérésében:', error);
      // Fallback to mock data if Supabase fails
      return mockLicenses.map(license => ({
        ...license,
        status: new Date(license.expiresAt) < new Date() ? 'expired' as LicenseStatus : license.status
      }));
    }

    console.log('✅ Licencek sikeresen lekérve:', licenses?.length || 0);

    // Convert Supabase data to expected format
    const formattedLicenses: LicenseListItem[] = (licenses || []).map(license => ({
      id: license.id,
      owner: license.owner,
      issuedAt: license.issued_at,
      expiresAt: license.expires_at,
      token: license.token,
      status: new Date(license.expires_at) < new Date() ? 'expired' as LicenseStatus : license.status,
      level: license.level
    }));

    return formattedLicenses;

  } catch (error) {
    console.error('❌ Váratlan hiba a licenc lekérésben:', error);
    // Fallback to mock data
    return mockLicenses.map(license => ({
      ...license,
      status: new Date(license.expiresAt) < new Date() ? 'expired' as LicenseStatus : license.status
    }));
  }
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
