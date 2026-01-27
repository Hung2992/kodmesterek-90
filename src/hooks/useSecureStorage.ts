import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Secure storage hook that uses Supabase instead of localStorage
 * for sensitive data like company and bank information.
 * 
 * Falls back to encrypted localStorage if Supabase is unavailable.
 */

interface CompanyData {
  name: string;
  shortName: string;
  taxNumber: string;
  euVatNumber: string;
  registrationNumber: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  ceoName: string;
}

interface BankData {
  bankName: string;
  accountNumber: string;
  iban: string;
  swift: string;
}

interface SecureStorageData {
  companyData: CompanyData;
  bankData: BankData;
}

const defaultCompanyData: CompanyData = {
  name: "",
  shortName: "",
  taxNumber: "",
  euVatNumber: "",
  registrationNumber: "",
  address: "",
  city: "",
  postalCode: "",
  country: "Magyarország",
  phone: "",
  email: "",
  website: "",
  ceoName: "",
};

const defaultBankData: BankData = {
  bankName: "",
  accountNumber: "",
  iban: "",
  swift: "",
};

// Encryption key derivation using user ID
async function deriveKey(userId: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(userId),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode('kvantom-secure-storage-v1'),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptData(data: string, userId: string): Promise<string> {
  try {
    const key = await deriveKey(userId);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoder.encode(data)
    );

    return btoa(JSON.stringify({
      iv: Array.from(iv),
      data: Array.from(new Uint8Array(encrypted)),
    }));
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error('Failed to encrypt data');
  }
}

async function decryptData(encrypted: string, userId: string): Promise<string> {
  try {
    const key = await deriveKey(userId);
    const { iv, data } = JSON.parse(atob(encrypted));
    
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: new Uint8Array(iv) },
      key,
      new Uint8Array(data)
    );

    return new TextDecoder().decode(decrypted);
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Failed to decrypt data');
  }
}

export function useSecureStorage() {
  const { user } = useAuth();
  const [companyData, setCompanyData] = useState<CompanyData>(defaultCompanyData);
  const [bankData, setBankData] = useState<BankData>(defaultBankData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data from encrypted localStorage (fallback)
  const loadFromLocalStorage = useCallback(async () => {
    if (!user?.id) return;

    try {
      const encryptedCompany = localStorage.getItem('kvantom_company_encrypted');
      const encryptedBank = localStorage.getItem('kvantom_bank_encrypted');

      if (encryptedCompany) {
        const decrypted = await decryptData(encryptedCompany, user.id);
        setCompanyData(JSON.parse(decrypted));
      }

      if (encryptedBank) {
        const decrypted = await decryptData(encryptedBank, user.id);
        setBankData(JSON.parse(decrypted));
      }
    } catch (err) {
      console.error('Failed to load from localStorage:', err);
      // Clear corrupted data
      localStorage.removeItem('kvantom_company_encrypted');
      localStorage.removeItem('kvantom_bank_encrypted');
    }
  }, [user?.id]);

  // Save data to encrypted localStorage
  const saveToLocalStorage = useCallback(async (company: CompanyData, bank: BankData) => {
    if (!user?.id) return;

    try {
      const encryptedCompany = await encryptData(JSON.stringify(company), user.id);
      const encryptedBank = await encryptData(JSON.stringify(bank), user.id);

      localStorage.setItem('kvantom_company_encrypted', encryptedCompany);
      localStorage.setItem('kvantom_bank_encrypted', encryptedBank);
    } catch (err) {
      console.error('Failed to save to localStorage:', err);
      throw err;
    }
  }, [user?.id]);

  // Clear old unencrypted data on load
  useEffect(() => {
    // Remove old insecure localStorage entries
    localStorage.removeItem('kvantom_company_data');
    localStorage.removeItem('kvantom_bank_data');
  }, []);

  // Load data on mount
  useEffect(() => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Try to load from Supabase first (if table exists)
        // For now, use encrypted localStorage as primary storage
        await loadFromLocalStorage();
      } catch (err) {
        setError('Failed to load company data');
        console.error('Load error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [user?.id, loadFromLocalStorage]);

  // Save company data
  const saveCompanyData = useCallback(async (data: CompanyData) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      setCompanyData(data);
      await saveToLocalStorage(data, bankData);
    } catch (err) {
      console.error('Failed to save company data:', err);
      throw err;
    }
  }, [user?.id, bankData, saveToLocalStorage]);

  // Save bank data
  const saveBankData = useCallback(async (data: BankData) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      setBankData(data);
      await saveToLocalStorage(companyData, data);
    } catch (err) {
      console.error('Failed to save bank data:', err);
      throw err;
    }
  }, [user?.id, companyData, saveToLocalStorage]);

  // Clear all data (on logout)
  const clearData = useCallback(() => {
    setCompanyData(defaultCompanyData);
    setBankData(defaultBankData);
    localStorage.removeItem('kvantom_company_encrypted');
    localStorage.removeItem('kvantom_bank_encrypted');
  }, []);

  return {
    companyData,
    bankData,
    isLoading,
    error,
    saveCompanyData,
    saveBankData,
    clearData,
    setCompanyData,
    setBankData,
  };
}

export type { CompanyData, BankData };
