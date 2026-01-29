import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { AUTH_REDIRECT_CONFIG, isProtectedRoute } from '@/lib/auth/redirectConfig';
import { Loader2 } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requiredRoles?: string[];
  fallback?: React.ReactNode;
}

/**
 * AuthGuard Component
 * 
 * Protects routes based on authentication status and user roles.
 * 
 * Usage:
 * ```tsx
 * <AuthGuard requireAuth>
 *   <ProtectedPage />
 * </AuthGuard>
 * 
 * <AuthGuard requireAuth requiredRoles={['admin']}>
 *   <AdminPage />
 * </AuthGuard>
 * ```
 */
export const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  requireAuth = true,
  requiredRoles = [],
  fallback,
}) => {
  const { user, loading, hasRole, rolesLoading } = useAuth();
  const location = useLocation();

  // Show loading state while checking auth
  if (loading || (requireAuth && rolesLoading)) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect to auth page if authentication is required but user is not logged in
  if (requireAuth && !user) {
    // Save the attempted URL for redirect after login
    const returnUrl = location.pathname + location.search;
    return (
      <Navigate 
        to={`${AUTH_REDIRECT_CONFIG.authPage}?returnUrl=${encodeURIComponent(returnUrl)}`} 
        replace 
      />
    );
  }

  // Check role requirements
  if (requireAuth && requiredRoles.length > 0) {
    const hasRequiredRole = requiredRoles.some(role => hasRole(role));
    
    if (!hasRequiredRole) {
      // User is logged in but doesn't have required role
      return (
        <div className="min-h-screen flex items-center justify-center flex-col gap-4">
          <h1 className="text-2xl font-bold text-destructive">Hozzáférés megtagadva</h1>
          <p className="text-muted-foreground">
            Nincs jogosultságod ehhez az oldalhoz.
          </p>
          <Navigate to={AUTH_REDIRECT_CONFIG.defaultRedirect} replace />
        </div>
      );
    }
  }

  return <>{children}</>;
};

export default AuthGuard;
