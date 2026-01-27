/**
 * Feature Flag System - Role/Org/User level feature toggles
 * 
 * Supports:
 * - Global feature flags
 * - Role-based feature access
 * - Organization-level overrides
 * - User-specific toggles
 * - Gradual rollouts (percentage-based)
 */

import React from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type FeatureFlagLevel = 'global' | 'role' | 'org' | 'user';

export interface FeatureFlag {
  key: string;
  name: string;
  description?: string;
  enabled: boolean;
  level: FeatureFlagLevel;
  /** For gradual rollouts (0-100) */
  rolloutPercentage?: number;
  /** Roles that have access when level = 'role' */
  allowedRoles?: string[];
  /** Organization IDs that have access when level = 'org' */
  allowedOrgs?: string[];
  /** User IDs that have access when level = 'user' */
  allowedUsers?: string[];
  /** Metadata for additional context */
  metadata?: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}

interface FeatureFlagStore {
  flags: Record<string, FeatureFlag>;
  userContext: {
    userId?: string;
    roles?: string[];
    orgId?: string;
  };
  setUserContext: (context: { userId?: string; roles?: string[]; orgId?: string }) => void;
  setFlags: (flags: FeatureFlag[]) => void;
  isEnabled: (key: string) => boolean;
  getFlag: (key: string) => FeatureFlag | undefined;
}

/**
 * Default feature flags
 */
const defaultFlags: FeatureFlag[] = [
  {
    key: 'workspace_v2',
    name: 'Workspace V2',
    description: 'Új workspace felület',
    enabled: true,
    level: 'global',
  },
  {
    key: 'async_export',
    name: 'Async Export',
    description: 'Aszinkron export háttérben',
    enabled: true,
    level: 'role',
    allowedRoles: ['super_admin', 'admin', 'accountant'],
  },
  {
    key: 'ai_suggestions',
    name: 'AI Suggestions',
    description: 'AI-alapú javaslatok a dashboardon',
    enabled: false,
    level: 'role',
    rolloutPercentage: 25,
    allowedRoles: ['super_admin'],
  },
  {
    key: 'real_time_notifications',
    name: 'Real-time Notifications',
    description: 'WebSocket alapú valós idejű értesítések',
    enabled: true,
    level: 'global',
  },
  {
    key: 'dark_mode_workspace',
    name: 'Dark Mode Workspace',
    description: 'Sötét mód a workspace-ekben',
    enabled: false,
    level: 'user',
    allowedUsers: [],
  },
  {
    key: 'advanced_analytics',
    name: 'Advanced Analytics',
    description: 'Haladó analitikai dashboard',
    enabled: true,
    level: 'role',
    allowedRoles: ['super_admin', 'admin', 'marketing', 'investor'],
  },
  {
    key: 'bulk_operations',
    name: 'Bulk Operations',
    description: 'Tömeges műveletek támogatása',
    enabled: true,
    level: 'role',
    allowedRoles: ['super_admin', 'admin'],
  },
  {
    key: 'contract_templates_v2',
    name: 'Contract Templates V2',
    description: 'Új szerződés sablon rendszer',
    enabled: false,
    level: 'org',
    rolloutPercentage: 50,
    allowedOrgs: [],
  },
];

/**
 * Zustand store for feature flags
 */
export const useFeatureFlagStore = create<FeatureFlagStore>()(
  persist(
    (set, get) => ({
      flags: defaultFlags.reduce((acc, flag) => {
        acc[flag.key] = flag;
        return acc;
      }, {} as Record<string, FeatureFlag>),
      userContext: {},

      setUserContext: (context) => set({ userContext: context }),

      setFlags: (flags) => set({
        flags: flags.reduce((acc, flag) => {
          acc[flag.key] = flag;
          return acc;
        }, {} as Record<string, FeatureFlag>),
      }),

      isEnabled: (key: string): boolean => {
        const { flags, userContext } = get();
        const flag = flags[key];
        
        if (!flag) return false;
        if (!flag.enabled) return false;

        switch (flag.level) {
          case 'global':
            return checkRollout(flag, userContext.userId);

          case 'role':
            if (!userContext.roles?.length) return false;
            const hasRole = flag.allowedRoles?.some(role => 
              userContext.roles?.includes(role)
            );
            return hasRole ? checkRollout(flag, userContext.userId) : false;

          case 'org':
            if (!userContext.orgId) return false;
            const hasOrg = flag.allowedOrgs?.includes(userContext.orgId);
            return hasOrg ? checkRollout(flag, userContext.userId) : false;

          case 'user':
            if (!userContext.userId) return false;
            return flag.allowedUsers?.includes(userContext.userId) ?? false;

          default:
            return false;
        }
      },

      getFlag: (key: string) => get().flags[key],
    }),
    {
      name: 'feature-flags',
      partialize: (state) => ({ userContext: state.userContext }),
    }
  )
);

/**
 * Check rollout percentage using consistent hashing
 */
function checkRollout(flag: FeatureFlag, userId?: string): boolean {
  if (!flag.rolloutPercentage || flag.rolloutPercentage >= 100) return true;
  if (!userId) return false;

  // Simple hash function for consistent rollout
  const hash = userId.split('').reduce((acc, char) => {
    return ((acc << 5) - acc) + char.charCodeAt(0);
  }, 0);
  
  const bucket = Math.abs(hash % 100);
  return bucket < flag.rolloutPercentage;
}

/**
 * useFeatureFlag - Hook for checking feature flag status
 * 
 * @example
 * const { isEnabled, flag } = useFeatureFlag('async_export');
 * 
 * if (isEnabled) {
 *   // Show async export UI
 * }
 */
export const useFeatureFlag = (key: string) => {
  const isEnabled = useFeatureFlagStore((state) => state.isEnabled(key));
  const flag = useFeatureFlagStore((state) => state.getFlag(key));

  return { isEnabled, flag };
};

/**
 * useFeatureFlags - Hook for multiple feature flags
 * 
 * @example
 * const flags = useFeatureFlags(['async_export', 'ai_suggestions']);
 * 
 * if (flags.async_export) { ... }
 */
export const useFeatureFlags = (keys: string[]) => {
  const isEnabled = useFeatureFlagStore((state) => state.isEnabled);
  
  return keys.reduce((acc, key) => {
    acc[key] = isEnabled(key);
    return acc;
  }, {} as Record<string, boolean>);
};

/**
 * Feature flag gate component
 * 
 * @example
 * <Feature flag="async_export" fallback={<LegacyExport />}>
 *   <AsyncExport />
 * </Feature>
 */
export const Feature: React.FC<{
  flag: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ flag, children, fallback = null }) => {
  const { isEnabled } = useFeatureFlag(flag);
  return <>{isEnabled ? children : fallback}</>;
};

