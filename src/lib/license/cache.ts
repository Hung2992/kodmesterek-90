
import { LicenseData } from './types';

let cachedLicense: LicenseData | null = null;
let cacheTimestamp: number = 0;

// Cache időtartama milliszekundumban (5 perc)
const CACHE_DURATION = 5 * 60 * 1000;

export function getCachedLicense(): LicenseData | null {
  // Ellenőrizzük, hogy a cache még érvényes-e
  if (cachedLicense && Date.now() - cacheTimestamp < CACHE_DURATION) {
    return cachedLicense;
  }
  
  // Ha lejárt a cache, töröljük
  if (cachedLicense && Date.now() - cacheTimestamp >= CACHE_DURATION) {
    clearCache();
  }
  
  return null;
}

export function setCachedLicense(data: LicenseData): void {
  cachedLicense = data;
  cacheTimestamp = Date.now();
  
  console.log('🔐 License cached successfully:', {
    id: data.id,
    status: data.status,
    expiresAt: data.expiresAt
  });
}

export function clearCache(): void {
  cachedLicense = null;
  cacheTimestamp = 0;
  console.log('🧹 License cache cleared');
}

export function isCacheValid(): boolean {
  return cachedLicense !== null && Date.now() - cacheTimestamp < CACHE_DURATION;
}
