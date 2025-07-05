
import { validateLicense, getLicenseDetails, checkCurrentLicenseStatus } from '../validator';
import { clearCache } from '../cache';
import { LicenseData } from '../types';

// Mock fetch globally
const mockFetch = jest.fn();
global.fetch = mockFetch as jest.MockedFunction<typeof fetch>;

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

const mockLicenseData: LicenseData = {
  id: 'test-license-123',
  owner: 'user@example.com',
  issuedAt: '2025-01-01T00:00:00Z',
  expiresAt: '2025-12-31T23:59:59Z',
  token: 'test-token-123',
  status: 'valid'
};

describe('License Validator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearCache();
    console.log = jest.fn();
    console.warn = jest.fn();
    console.error = jest.fn();
  });

  describe('validateLicense', () => {
    it('should return valid status on successful API response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockLicenseData),
      } as Response);

      const result = await validateLicense('test-token-123');
      
      expect(result).toBe('valid');
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.lovable.dev/license/validate',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ token: 'test-token-123' })
        })
      );
    });

    it('should return invalid for empty token', async () => {
      const result = await validateLicense('');
      
      expect(result).toBe('invalid');
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should return expired for expired license', async () => {
      const expiredLicense = {
        ...mockLicenseData,
        expiresAt: '2020-01-01T00:00:00Z', // Expired date
        status: 'valid' as const
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(expiredLicense),
      } as Response);

      const result = await validateLicense('test-token-123');
      
      expect(result).toBe('expired');
    });

    it('should return invalid on API error', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found'
      } as Response);

      const result = await validateLicense('invalid-token');
      
      expect(result).toBe('pending');
    });

    it('should return pending on network error', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await validateLicense('test-token-123');
      
      expect(result).toBe('pending');
    });

    it('should use cached license when available and valid', async () => {
      // First call to populate cache
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockLicenseData),
      } as Response);

      await validateLicense('test-token-123');
      
      // Second call should use cache
      const result = await validateLicense('test-token-123');
      
      expect(result).toBe('valid');
      expect(mockFetch).toHaveBeenCalledTimes(1); // Only called once
    });
  });

  describe('getLicenseDetails', () => {
    it('should return detailed license information', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockLicenseData),
      } as Response);

      const result = await getLicenseDetails('test-token-123');
      
      expect(result.status).toBe('valid');
      expect(result.data).toEqual(mockLicenseData);
      expect(result.error).toBeUndefined();
    });

    it('should return error for invalid token', async () => {
      const result = await getLicenseDetails('');
      
      expect(result.status).toBe('invalid');
      expect(result.error).toBe('Empty license token');
    });
  });

  describe('checkCurrentLicenseStatus', () => {
    it('should check license from localStorage', async () => {
      mockLocalStorage.getItem.mockReturnValue('stored-token');
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ...mockLicenseData, token: 'stored-token' }),
      } as Response);

      const result = await checkCurrentLicenseStatus();
      
      expect(result).toBe('valid');
      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('LICENSE_TOKEN');
    });

    it('should return invalid when no token in localStorage', async () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const result = await checkCurrentLicenseStatus();
      
      expect(result).toBe('invalid');
    });
  });
});
