
import { LicenseData, LicenseStatus, LicenseValidationResult } from './types';
import { getCachedLicense, setCachedLicense, isCacheValid } from './cache';

// Quantum-grade license validation endpoint
const API_URL = 'https://api.lovable.dev/license/validate';

/**
 * Licenc token validálása távoli API-val és offline cache fallback-kel
 */
export async function validateLicense(token: string): Promise<LicenseStatus> {
  if (!token || token.trim() === '') {
    console.warn('🚫 Empty license token provided');
    return 'invalid';
  }

  // Offline cache ellenőrzése először
  const cached = getCachedLicense();
  if (cached && cached.token === token && cached.status === 'valid') {
    console.log('✅ Using valid cached license');
    return 'valid';
  }

  try {
    console.log('🔍 Validating license token remotely...');
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      console.warn(`❌ License validation failed: ${response.status} ${response.statusText}`);
      return handleValidationFailure(cached);
    }

    const data: LicenseData = await response.json();
    
    // Ellenőrizzük, hogy a licenc nem járt-e le
    if (new Date(data.expiresAt) < new Date()) {
      console.warn('⏰ License has expired');
      return 'expired';
    }

    // Cache-elünk minden sikeres választ
    setCachedLicense(data);
    
    console.log('✅ License validation successful:', data.status);
    return data.status;
    
  } catch (error) {
    console.error('🚨 License validation network error:', error);
    return handleValidationFailure(cached);
  }
}

/**
 * Részletes licenc információk lekérése
 */
export async function getLicenseDetails(token: string): Promise<LicenseValidationResult> {
  if (!token || token.trim() === '') {
    return {
      status: 'invalid',
      error: 'Empty license token'
    };
  }

  const cached = getCachedLicense();
  if (cached && cached.token === token && isCacheValid()) {
    return {
      status: cached.status,
      data: cached
    };
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      return {
        status: 'invalid',
        error: `Validation failed: ${response.status}`
      };
    }

    const data: LicenseData = await response.json();
    setCachedLicense(data);

    return {
      status: data.status,
      data
    };

  } catch (error) {
    return {
      status: cached?.status || 'pending',
      data: cached || undefined,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Validálási hiba esetén cache-ből próbálunk visszaadni státuszt
 */
function handleValidationFailure(cached: LicenseData | null): LicenseStatus {
  if (cached) {
    console.log('🔄 Using cached license status due to validation failure');
    return cached.status;
  }
  
  console.warn('⚠️ No cached license available, returning pending');
  return 'pending';
}

/**
 * Licenc státusz ellenőrzése localStorage token alapján
 */
export async function checkCurrentLicenseStatus(): Promise<LicenseStatus> {
  const token = localStorage.getItem('LICENSE_TOKEN');
  
  if (!token) {
    console.log('🔍 No license token found in localStorage');
    return 'invalid';
  }
  
  return await validateLicense(token);
}

/**
 * Licenc token mentése localStorage-ba
 */
export function storeLicenseToken(token: string): void {
  localStorage.setItem('LICENSE_TOKEN', token);
  console.log('💾 License token stored in localStorage');
}

/**
 * Licenc token törlése
 */
export function clearLicenseToken(): void {
  localStorage.removeItem('LICENSE_TOKEN');
  console.log('🗑️ License token cleared from localStorage');
}
