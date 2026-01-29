/**
 * Auth Redirect Configuration
 * 
 * Centralized configuration for authentication redirects.
 * This ensures consistent redirect URLs across all auth methods.
 */

export const AUTH_REDIRECT_CONFIG = {
  // Default redirect after successful sign in/up
  defaultRedirect: '/',
  
  // Auth page (login/signup)
  authPage: '/auth',
  
  // Protected route redirect (when not authenticated)
  protectedRouteRedirect: '/auth',
  
  // OAuth callback path (handled by Supabase)
  oauthCallback: '/auth/v1/callback',
} as const;

/**
 * Get the full redirect URL for auth operations
 */
export function getAuthRedirectUrl(path: string = AUTH_REDIRECT_CONFIG.defaultRedirect): string {
  return `${window.location.origin}${path}`;
}

/**
 * Get OAuth redirect URL
 * This should match what's configured in Supabase Dashboard → Authentication → URL Configuration
 */
export function getOAuthRedirectUrl(): string {
  return getAuthRedirectUrl(AUTH_REDIRECT_CONFIG.defaultRedirect);
}

/**
 * Validate if the current URL is a valid redirect target
 */
export function isValidRedirectUrl(url: string): boolean {
  try {
    const parsedUrl = new URL(url, window.location.origin);
    // Only allow redirects to the same origin
    return parsedUrl.origin === window.location.origin;
  } catch {
    return false;
  }
}

/**
 * Protected routes that require authentication
 */
export const PROTECTED_ROUTES = [
  '/dashboard',
  '/account',
  '/admin',
  '/company-onboarding',
  '/settings',
  '/wallet',
  '/analytics',
] as const;

/**
 * Public routes that don't require authentication
 */
export const PUBLIC_ROUTES = [
  '/',
  '/auth',
  '/pricing',
  '/about',
] as const;

/**
 * Check if a route requires authentication
 */
export function isProtectedRoute(path: string): boolean {
  return PROTECTED_ROUTES.some(route => path.startsWith(route));
}

/**
 * Check if a route is public
 */
export function isPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.some(route => path === route || path.startsWith(route));
}
