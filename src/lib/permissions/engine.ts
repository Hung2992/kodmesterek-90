/**
 * Permission Engine - Capability-based access control for UI elements
 * 
 * This module provides a DSL for permission checks that integrates with
 * the backend permission system and enables fine-grained UI control.
 */

import { Permission, PERMISSIONS } from '@/lib/permissions/constants';
import { usePermissions } from '@/hooks/usePermissions';

/**
 * Permission check result with metadata
 */
export interface PermissionResult {
  allowed: boolean;
  permission: Permission;
  reason?: string;
}

/**
 * Permission check function type
 */
export type CanFunction = (permission: Permission) => boolean;
export type CannotFunction = (permission: Permission) => boolean;

/**
 * usePermissionEngine - Hook providing can/cannot DSL
 * 
 * @example
 * const { can, cannot, canAny, canAll } = usePermissionEngine();
 * 
 * if (can('finance.export')) {
 *   // Show export button
 * }
 * 
 * if (cannot('system.lock')) {
 *   // Disable lock button
 * }
 */
export const usePermissionEngine = () => {
  const { 
    hasPermission, 
    hasAnyPermission, 
    hasAllPermissions, 
    loading,
    isSuperAdmin 
  } = usePermissions();

  /**
   * Check if user CAN perform an action
   */
  const can: CanFunction = (permission: Permission): boolean => {
    return hasPermission(permission);
  };

  /**
   * Check if user CANNOT perform an action
   */
  const cannot: CannotFunction = (permission: Permission): boolean => {
    return !hasPermission(permission);
  };

  /**
   * Check if user can perform ANY of the actions
   */
  const canAny = (permissions: Permission[]): boolean => {
    return hasAnyPermission(permissions);
  };

  /**
   * Check if user can perform ALL of the actions
   */
  const canAll = (permissions: Permission[]): boolean => {
    return hasAllPermissions(permissions);
  };

  /**
   * Get detailed permission check result
   */
  const check = (permission: Permission): PermissionResult => {
    const allowed = hasPermission(permission);
    return {
      allowed,
      permission,
      reason: allowed 
        ? undefined 
        : isSuperAdmin 
          ? 'Permission not found' 
          : 'Insufficient privileges',
    };
  };

  /**
   * Check multiple permissions and return results
   */
  const checkAll = (permissions: Permission[]): PermissionResult[] => {
    return permissions.map(check);
  };

  return {
    can,
    cannot,
    canAny,
    canAll,
    check,
    checkAll,
    loading,
    isSuperAdmin,
  };
};

/**
 * Permission gate wrapper for components
 * 
 * @example
 * <PermissionGate permission="finance.export" fallback={<Disabled />}>
 *   <ExportButton />
 * </PermissionGate>
 */
export { Can, CanAny, CanAll } from '@/components/permissions/Can';

/**
 * Common permission checks as named functions
 */
export const PermissionChecks = {
  // User management
  canViewUsers: () => PERMISSIONS.USERS_VIEW,
  canManageUsers: () => PERMISSIONS.USERS_MANAGE,
  canManageRoles: () => PERMISSIONS.USERS_ROLES_MANAGE,
  
  // Admin
  canAccessDashboard: () => PERMISSIONS.ADMIN_DASHBOARD,
  canViewAudit: () => PERMISSIONS.ADMIN_AUDIT_VIEW,
  canChangeSettings: () => PERMISSIONS.ADMIN_SETTINGS,
  
  // Finance
  canViewFinance: () => PERMISSIONS.FINANCE_VIEW,
  canManageFinance: () => PERMISSIONS.FINANCE_MANAGE,
  canExportFinance: () => PERMISSIONS.FINANCE_EXPORT,
  canViewReports: () => PERMISSIONS.FINANCE_REPORTS,
  
  // Contracts
  canViewContracts: () => PERMISSIONS.CONTRACTS_VIEW,
  canManageContracts: () => PERMISSIONS.CONTRACTS_MANAGE,
  canSignContracts: () => PERMISSIONS.CONTRACTS_SIGN,
} as const;
