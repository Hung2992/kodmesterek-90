/**
 * Activity Log Service - Tracks user actions within workspaces
 * 
 * Provides middleware for logging clicks, exports, changes, and other
 * trackable events with full context (user, role, workspace, timestamp).
 */

import { supabase } from '@/integrations/supabase/client';

export type ActivityType = 
  | 'click'
  | 'export'
  | 'create'
  | 'update'
  | 'delete'
  | 'view'
  | 'navigate'
  | 'search'
  | 'filter'
  | 'login'
  | 'logout'
  | 'error';

export type ActivitySource = 
  | 'workspace'
  | 'admin'
  | 'finance'
  | 'contracts'
  | 'users'
  | 'security'
  | 'marketing'
  | 'system';

export interface ActivityLogEntry {
  id?: string;
  user_id: string;
  type: ActivityType;
  source: ActivitySource;
  action: string;
  resource_type?: string;
  resource_id?: string;
  metadata?: Record<string, unknown>;
  workspace_role?: string;
  ip_address?: string;
  user_agent?: string;
  created_at?: string;
}

/**
 * In-memory activity buffer for batching
 */
let activityBuffer: ActivityLogEntry[] = [];
let flushTimeout: ReturnType<typeof setTimeout> | null = null;
const FLUSH_INTERVAL = 5000; // 5 seconds
const BUFFER_SIZE = 10;

/**
 * Log a single activity
 */
export const logActivity = async (entry: Omit<ActivityLogEntry, 'id' | 'created_at'>): Promise<void> => {
  activityBuffer.push({
    ...entry,
    user_agent: navigator.userAgent,
  });

  // Flush immediately if buffer is full
  if (activityBuffer.length >= BUFFER_SIZE) {
    await flushActivityLog();
  } else if (!flushTimeout) {
    // Schedule flush
    flushTimeout = setTimeout(flushActivityLog, FLUSH_INTERVAL);
  }
};

/**
 * Flush buffered activities to the database
 */
export const flushActivityLog = async (): Promise<void> => {
  if (flushTimeout) {
    clearTimeout(flushTimeout);
    flushTimeout = null;
  }

  if (activityBuffer.length === 0) return;

  const entries = [...activityBuffer];
  activityBuffer = [];

  try {
    // For now, log to console - in production, this would go to a table
    console.log('[ActivityLog] Flushing entries:', entries);
    
    // TODO: Uncomment when activity_log table is created
    // const { error } = await supabase
    //   .from('activity_log')
    //   .insert(entries);
    // 
    // if (error) {
    //   console.error('[ActivityLog] Failed to flush:', error);
    //   // Re-add failed entries
    //   activityBuffer = [...entries, ...activityBuffer];
    // }
  } catch (error) {
    console.error('[ActivityLog] Unexpected error:', error);
    activityBuffer = [...entries, ...activityBuffer];
  }
};

/**
 * Activity tracking hook for components
 */
export const useActivityTracker = (source: ActivitySource, workspaceRole?: string) => {
  const trackClick = (action: string, metadata?: Record<string, unknown>) => {
    const user = supabase.auth.getUser();
    user.then(({ data }) => {
      if (data.user) {
        logActivity({
          user_id: data.user.id,
          type: 'click',
          source,
          action,
          workspace_role: workspaceRole,
          metadata,
        });
      }
    });
  };

  const trackExport = (format: string, resourceType: string, count?: number) => {
    const user = supabase.auth.getUser();
    user.then(({ data }) => {
      if (data.user) {
        logActivity({
          user_id: data.user.id,
          type: 'export',
          source,
          action: `export_${format}`,
          resource_type: resourceType,
          workspace_role: workspaceRole,
          metadata: { format, count },
        });
      }
    });
  };

  const trackView = (resourceType: string, resourceId?: string) => {
    const user = supabase.auth.getUser();
    user.then(({ data }) => {
      if (data.user) {
        logActivity({
          user_id: data.user.id,
          type: 'view',
          source,
          action: `view_${resourceType}`,
          resource_type: resourceType,
          resource_id: resourceId,
          workspace_role: workspaceRole,
        });
      }
    });
  };

  const trackChange = (
    action: 'create' | 'update' | 'delete',
    resourceType: string,
    resourceId: string,
    changes?: Record<string, unknown>
  ) => {
    const user = supabase.auth.getUser();
    user.then(({ data }) => {
      if (data.user) {
        logActivity({
          user_id: data.user.id,
          type: action,
          source,
          action: `${action}_${resourceType}`,
          resource_type: resourceType,
          resource_id: resourceId,
          workspace_role: workspaceRole,
          metadata: changes,
        });
      }
    });
  };

  const trackSearch = (query: string, resultCount?: number) => {
    const user = supabase.auth.getUser();
    user.then(({ data }) => {
      if (data.user) {
        logActivity({
          user_id: data.user.id,
          type: 'search',
          source,
          action: 'search',
          workspace_role: workspaceRole,
          metadata: { query, resultCount },
        });
      }
    });
  };

  const trackError = (errorType: string, errorMessage: string, context?: Record<string, unknown>) => {
    const user = supabase.auth.getUser();
    user.then(({ data }) => {
      if (data.user) {
        logActivity({
          user_id: data.user.id,
          type: 'error',
          source,
          action: `error_${errorType}`,
          workspace_role: workspaceRole,
          metadata: { errorMessage, ...context },
        });
      }
    });
  };

  return {
    trackClick,
    trackExport,
    trackView,
    trackChange,
    trackSearch,
    trackError,
  };
};

// Flush on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    if (activityBuffer.length > 0) {
      // Sync flush on unload
      navigator.sendBeacon?.('/api/activity-log', JSON.stringify(activityBuffer));
    }
  });
}
