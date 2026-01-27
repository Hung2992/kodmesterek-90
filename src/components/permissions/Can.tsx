import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { Permission } from '@/lib/permissions/constants';

interface CanProps {
  /** Required permission to render children */
  permission: Permission;
  /** Content to render if permission is granted */
  children: React.ReactNode;
  /** Optional fallback content if permission is denied */
  fallback?: React.ReactNode;
  /** Optional loading state content */
  loading?: React.ReactNode;
}

/**
 * Permission gate component
 * 
 * Renders children only if the user has the specified permission.
 * 
 * @example
 * <Can permission={PERMISSIONS.ADMIN_AUDIT_VIEW}>
 *   <AuditLogPanel />
 * </Can>
 * 
 * @example
 * <Can 
 *   permission={PERMISSIONS.FINANCE_EXPORT}
 *   fallback={<UpgradePrompt />}
 * >
 *   <ExportButton />
 * </Can>
 */
export const Can: React.FC<CanProps> = ({
  permission,
  children,
  fallback = null,
  loading: loadingContent = null,
}) => {
  const { hasPermission, loading } = usePermissions();

  if (loading) {
    return <>{loadingContent}</>;
  }

  if (!hasPermission(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

interface CanAnyProps {
  /** Array of permissions - at least one must be granted */
  permissions: Permission[];
  /** Content to render if any permission is granted */
  children: React.ReactNode;
  /** Optional fallback content if all permissions are denied */
  fallback?: React.ReactNode;
  /** Optional loading state content */
  loading?: React.ReactNode;
}

/**
 * Permission gate component for multiple permissions (OR logic)
 * 
 * Renders children if the user has ANY of the specified permissions.
 * 
 * @example
 * <CanAny permissions={[PERMISSIONS.FINANCE_VIEW, PERMISSIONS.FINANCE_MANAGE]}>
 *   <FinanceSection />
 * </CanAny>
 */
export const CanAny: React.FC<CanAnyProps> = ({
  permissions,
  children,
  fallback = null,
  loading: loadingContent = null,
}) => {
  const { hasAnyPermission, loading } = usePermissions();

  if (loading) {
    return <>{loadingContent}</>;
  }

  if (!hasAnyPermission(permissions)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

interface CanAllProps {
  /** Array of permissions - all must be granted */
  permissions: Permission[];
  /** Content to render if all permissions are granted */
  children: React.ReactNode;
  /** Optional fallback content if any permission is denied */
  fallback?: React.ReactNode;
  /** Optional loading state content */
  loading?: React.ReactNode;
}

/**
 * Permission gate component for multiple permissions (AND logic)
 * 
 * Renders children only if the user has ALL of the specified permissions.
 * 
 * @example
 * <CanAll permissions={[PERMISSIONS.CONTRACTS_VIEW, PERMISSIONS.CONTRACTS_SIGN]}>
 *   <ContractSigningPanel />
 * </CanAll>
 */
export const CanAll: React.FC<CanAllProps> = ({
  permissions,
  children,
  fallback = null,
  loading: loadingContent = null,
}) => {
  const { hasAllPermissions, loading } = usePermissions();

  if (loading) {
    return <>{loadingContent}</>;
  }

  if (!hasAllPermissions(permissions)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
