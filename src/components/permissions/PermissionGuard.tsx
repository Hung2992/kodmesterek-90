import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { usePermissions } from '@/hooks/usePermissions';
import { Permission } from '@/lib/permissions/constants';
import { Loader2, ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PermissionGuardProps {
  /** Required permission to access the route */
  permission: Permission;
  /** Child routes/components */
  children: React.ReactNode;
  /** Redirect path if permission denied (default: show access denied) */
  redirectTo?: string;
}

/**
 * Route-level permission guard
 * 
 * Protects entire routes based on user permissions.
 * Use in router configuration for permission-gated pages.
 * 
 * @example
 * <Route 
 *   path="/admin/audit" 
 *   element={
 *     <PermissionGuard permission={PERMISSIONS.ADMIN_AUDIT_VIEW}>
 *       <AuditLogPage />
 *     </PermissionGuard>
 *   } 
 * />
 */
export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  children,
  redirectTo,
}) => {
  const { hasPermission, loading, error } = usePermissions();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Jogosultságok ellenőrzése...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShieldX className="h-12 w-12 mx-auto mb-4 text-destructive" />
          <h2 className="text-xl font-semibold mb-2">Jogosultság hiba</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
          >
            Újrapróbálás
          </Button>
        </div>
      </div>
    );
  }

  if (!hasPermission(permission)) {
    if (redirectTo) {
      return <Navigate to={redirectTo} state={{ from: location }} replace />;
    }

    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md p-8">
          <ShieldX className="h-16 w-16 mx-auto mb-6 text-destructive" />
          <h1 className="text-2xl font-bold mb-2">Hozzáférés megtagadva</h1>
          <p className="text-muted-foreground mb-6">
            Nincs jogosultságod az oldal megtekintéséhez.
            Kérj megfelelő jogosultságot a rendszergazdától.
          </p>
          <div className="flex gap-3 justify-center">
            <Button
              variant="outline"
              onClick={() => window.history.back()}
            >
              Vissza
            </Button>
            <Button asChild>
              <a href="/">Kezdőlap</a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
