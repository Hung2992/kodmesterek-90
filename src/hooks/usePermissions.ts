import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Permission, PERMISSIONS } from '@/lib/permissions/constants';

interface PermissionState {
  permissions: Permission[];
  loading: boolean;
  error: string | null;
}

interface UsePermissionsReturn extends PermissionState {
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  refreshPermissions: () => Promise<void>;
  isSuperAdmin: boolean;
}

/**
 * Hook for managing user permissions
 * 
 * Fetches permissions from the database and caches them at session level.
 * Provides helper methods for checking permissions.
 * 
 * @example
 * const { hasPermission, loading } = usePermissions();
 * if (hasPermission(PERMISSIONS.ADMIN_AUDIT_VIEW)) {
 *   // Show audit log
 * }
 */
export const usePermissions = (): UsePermissionsReturn => {
  const { user, userRoles } = useAuth();
  const [state, setState] = useState<PermissionState>({
    permissions: [],
    loading: true,
    error: null,
  });

  // Check if user is super_admin (implicit all permissions)
  const isSuperAdmin = useMemo(() => {
    return userRoles.includes('super_admin');
  }, [userRoles]);

  // Fetch permissions from database
  const fetchPermissions = useCallback(async () => {
    if (!user?.id) {
      setState({
        permissions: [],
        loading: false,
        error: null,
      });
      return;
    }

    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      // If super_admin, grant all permissions client-side for UI convenience.
      // NOTE: This is a frontend optimization only. Backend RPC (has_permission) 
      // remains the authoritative source of truth and independently validates 
      // super_admin status on every protected operation.
      if (isSuperAdmin) {
        setState({
          permissions: Object.values(PERMISSIONS) as Permission[],
          loading: false,
          error: null,
        });
        return;
      }

      // Fetch user's permissions via RPC
      const { data, error } = await supabase.rpc('get_user_permissions' as any, {
        _user_id: user.id,
      });

      if (error) {
        console.error('Error fetching permissions:', error);
        setState({
          permissions: [],
          loading: false,
          error: error.message,
        });
        return;
      }

      setState({
        permissions: (data as Permission[]) || [],
        loading: false,
        error: null,
      });
    } catch (err) {
      console.error('Unexpected error fetching permissions:', err);
      setState({
        permissions: [],
        loading: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }, [user?.id, isSuperAdmin]);

  // Fetch permissions when user changes
  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  // Check if user has a specific permission
  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      // Super admin has all permissions
      if (isSuperAdmin) return true;
      
      // Check explicit permission
      return state.permissions.includes(permission);
    },
    [state.permissions, isSuperAdmin]
  );

  // Check if user has any of the specified permissions
  const hasAnyPermission = useCallback(
    (permissions: Permission[]): boolean => {
      if (isSuperAdmin) return true;
      return permissions.some(p => state.permissions.includes(p));
    },
    [state.permissions, isSuperAdmin]
  );

  // Check if user has all of the specified permissions
  const hasAllPermissions = useCallback(
    (permissions: Permission[]): boolean => {
      if (isSuperAdmin) return true;
      return permissions.every(p => state.permissions.includes(p));
    },
    [state.permissions, isSuperAdmin]
  );

  return {
    ...state,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    refreshPermissions: fetchPermissions,
    isSuperAdmin,
  };
};
