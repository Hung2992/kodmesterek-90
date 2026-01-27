/**
 * Permission Constants - Single Source of Truth
 * 
 * These constants map to the permissions stored in the database.
 * Using constants prevents typos and enables refactor-safe code.
 * 
 * @see supabase/migrations - permissions table seed
 */

// User management permissions
export const PERMISSIONS = {
  // Users domain
  USERS_VIEW: 'users.view',
  USERS_MANAGE: 'users.manage',
  USERS_ROLES_MANAGE: 'users.roles.manage',
  
  // Admin domain
  ADMIN_DASHBOARD: 'admin.dashboard',
  ADMIN_SETTINGS: 'admin.settings',
  ADMIN_AUDIT_VIEW: 'admin.audit.view',
  
  // Finance domain
  FINANCE_VIEW: 'finance.view',
  FINANCE_MANAGE: 'finance.manage',
  FINANCE_REPORTS: 'finance.reports',
  FINANCE_EXPORT: 'finance.export',
  
  // Contracts domain
  CONTRACTS_VIEW: 'contracts.view',
  CONTRACTS_MANAGE: 'contracts.manage',
  CONTRACTS_SIGN: 'contracts.sign',
  
  // System domain (super_admin only)
  SYSTEM_ALL: 'system.all',
} as const;

// Type for permission values
export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Permission categories for UI grouping
export const PERMISSION_CATEGORIES = {
  users: {
    label: 'Felhasználók',
    icon: 'Users',
    permissions: [
      PERMISSIONS.USERS_VIEW,
      PERMISSIONS.USERS_MANAGE,
      PERMISSIONS.USERS_ROLES_MANAGE,
    ],
  },
  admin: {
    label: 'Adminisztráció',
    icon: 'Settings',
    permissions: [
      PERMISSIONS.ADMIN_DASHBOARD,
      PERMISSIONS.ADMIN_SETTINGS,
      PERMISSIONS.ADMIN_AUDIT_VIEW,
    ],
  },
  finance: {
    label: 'Pénzügyek',
    icon: 'DollarSign',
    permissions: [
      PERMISSIONS.FINANCE_VIEW,
      PERMISSIONS.FINANCE_MANAGE,
      PERMISSIONS.FINANCE_REPORTS,
      PERMISSIONS.FINANCE_EXPORT,
    ],
  },
  contracts: {
    label: 'Szerződések',
    icon: 'FileText',
    permissions: [
      PERMISSIONS.CONTRACTS_VIEW,
      PERMISSIONS.CONTRACTS_MANAGE,
      PERMISSIONS.CONTRACTS_SIGN,
    ],
  },
} as const;

// Permission descriptions for UI
export const PERMISSION_DESCRIPTIONS: Record<Permission, string> = {
  [PERMISSIONS.USERS_VIEW]: 'Felhasználók listázása és megtekintése',
  [PERMISSIONS.USERS_MANAGE]: 'Felhasználók létrehozása, szerkesztése',
  [PERMISSIONS.USERS_ROLES_MANAGE]: 'Szerepkörök hozzárendelése és törlése',
  [PERMISSIONS.ADMIN_DASHBOARD]: 'Admin dashboard elérése',
  [PERMISSIONS.ADMIN_SETTINGS]: 'Rendszerbeállítások módosítása',
  [PERMISSIONS.ADMIN_AUDIT_VIEW]: 'Audit log megtekintése',
  [PERMISSIONS.FINANCE_VIEW]: 'Pénzügyi adatok megtekintése',
  [PERMISSIONS.FINANCE_MANAGE]: 'Pénzügyi tranzakciók kezelése',
  [PERMISSIONS.FINANCE_REPORTS]: 'Pénzügyi riportok generálása',
  [PERMISSIONS.FINANCE_EXPORT]: 'Pénzügyi adatok exportálása',
  [PERMISSIONS.CONTRACTS_VIEW]: 'Szerződések megtekintése',
  [PERMISSIONS.CONTRACTS_MANAGE]: 'Szerződések létrehozása és szerkesztése',
  [PERMISSIONS.CONTRACTS_SIGN]: 'Szerződések aláírása',
  [PERMISSIONS.SYSTEM_ALL]: 'Teljes rendszer hozzáférés',
};
