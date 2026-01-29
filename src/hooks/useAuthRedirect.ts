import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { AUTH_REDIRECT_CONFIG, isValidRedirectUrl } from '@/lib/auth/redirectConfig';

interface UseAuthRedirectOptions {
  /**
   * Where to redirect authenticated users
   * @default AUTH_REDIRECT_CONFIG.defaultRedirect
   */
  authenticatedRedirect?: string;
  
  /**
   * Where to redirect unauthenticated users
   * @default AUTH_REDIRECT_CONFIG.authPage
   */
  unauthenticatedRedirect?: string;
  
  /**
   * Only redirect if the user IS authenticated
   */
  whenAuthenticated?: boolean;
  
  /**
   * Only redirect if the user is NOT authenticated
   */
  whenUnauthenticated?: boolean;
}

/**
 * Hook for handling auth-based redirects
 * 
 * Usage:
 * ```tsx
 * // Redirect authenticated users away from login page
 * useAuthRedirect({ whenAuthenticated: true, authenticatedRedirect: '/' });
 * 
 * // Redirect unauthenticated users to login
 * useAuthRedirect({ whenUnauthenticated: true });
 * ```
 */
export function useAuthRedirect(options: UseAuthRedirectOptions = {}) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    authenticatedRedirect = AUTH_REDIRECT_CONFIG.defaultRedirect,
    unauthenticatedRedirect = AUTH_REDIRECT_CONFIG.authPage,
    whenAuthenticated = false,
    whenUnauthenticated = false,
  } = options;

  useEffect(() => {
    if (loading) return;

    // Check for returnUrl in query params
    const searchParams = new URLSearchParams(location.search);
    const returnUrl = searchParams.get('returnUrl');

    if (whenAuthenticated && user) {
      // Redirect authenticated users
      let redirectTo = authenticatedRedirect;
      
      // If there's a valid returnUrl, use it instead
      if (returnUrl && isValidRedirectUrl(returnUrl)) {
        redirectTo = returnUrl;
      }
      
      navigate(redirectTo, { replace: true });
    }

    if (whenUnauthenticated && !user) {
      // Redirect unauthenticated users
      navigate(unauthenticatedRedirect, { replace: true });
    }
  }, [
    user,
    loading,
    navigate,
    location.search,
    whenAuthenticated,
    whenUnauthenticated,
    authenticatedRedirect,
    unauthenticatedRedirect,
  ]);

  return { user, loading };
}

export default useAuthRedirect;
