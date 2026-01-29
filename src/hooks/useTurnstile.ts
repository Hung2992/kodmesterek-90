import { useState, useCallback } from 'react';

interface UseTurnstileReturn {
  token: string | null;
  setToken: (token: string | null) => void;
  isVerified: boolean;
  reset: () => void;
  error: string | null;
  setError: (error: string | null) => void;
}

/**
 * Hook for managing Turnstile CAPTCHA state
 * 
 * Example usage:
 * ```tsx
 * const { token, setToken, isVerified, reset, error } = useTurnstile();
 * 
 * const handleSignUp = async () => {
 *   if (!isVerified) {
 *     toast.error('Please complete the CAPTCHA');
 *     return;
 *   }
 *   
 *   await supabase.auth.signUp({
 *     email,
 *     password,
 *     options: { captchaToken: token }
 *   });
 *   
 *   reset(); // Reset for next use
 * };
 * ```
 */
export function useTurnstile(): UseTurnstileReturn {
  const [token, setTokenState] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const setToken = useCallback((newToken: string | null) => {
    setTokenState(newToken);
    if (newToken) {
      setError(null);
    }
  }, []);

  const reset = useCallback(() => {
    setTokenState(null);
    setError(null);
  }, []);

  return {
    token,
    setToken,
    isVerified: token !== null,
    reset,
    error,
    setError,
  };
}

export default useTurnstile;
