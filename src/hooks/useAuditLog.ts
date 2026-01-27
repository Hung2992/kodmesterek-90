import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface AuditLogEntry {
  id: string;
  actor_user_id: string | null;
  actor_display_name: string | null;
  actor_roles: string[] | null;
  target_user_id: string;
  target_display_name: string | null;
  target_roles_before: string[] | null;
  target_roles_after: string[] | null;
  action: 'grant' | 'revoke' | 'grant_denied' | 'revoke_denied';
  role_affected: string;
  success: boolean;
  reason: string | null;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface AuditLogFilters {
  targetUserId?: string;
  action?: 'grant' | 'revoke' | 'grant_denied' | 'revoke_denied';
  success?: boolean;
  limit?: number;
  offset?: number;
}

interface UseAuditLogState {
  entries: AuditLogEntry[];
  loading: boolean;
  error: string | null;
  totalCount: number;
}

interface UseAuditLogReturn extends UseAuditLogState {
  fetchLogs: (filters?: AuditLogFilters) => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * Hook for fetching and managing role audit logs
 * 
 * @example
 * const { entries, loading, fetchLogs } = useAuditLog();
 * 
 * useEffect(() => {
 *   fetchLogs({ limit: 50 });
 * }, []);
 */
export const useAuditLog = (): UseAuditLogReturn => {
  const [state, setState] = useState<UseAuditLogState>({
    entries: [],
    loading: false,
    error: null,
    totalCount: 0,
  });
  const [lastFilters, setLastFilters] = useState<AuditLogFilters>({});

  const fetchLogs = useCallback(async (filters: AuditLogFilters = {}) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    setLastFilters(filters);

    try {
      const { data, error } = await supabase.rpc('get_role_audit_log' as any, {
        p_target_user_id: filters.targetUserId || null,
        p_action: filters.action || null,
        p_success: filters.success ?? null,
        p_limit: filters.limit || 50,
        p_offset: filters.offset || 0,
      });

      if (error) {
        console.error('Error fetching audit log:', error);
        setState({
          entries: [],
          loading: false,
          error: error.message,
          totalCount: 0,
        });
        return;
      }

      // Transform the data to match our interface
      const entries: AuditLogEntry[] = (data || []).map((row: any) => ({
        id: row.id,
        actor_user_id: row.actor_user_id,
        actor_display_name: row.actor_display_name,
        actor_roles: row.actor_roles,
        target_user_id: row.target_user_id,
        target_display_name: row.target_display_name,
        target_roles_before: row.target_roles_before,
        target_roles_after: row.target_roles_after,
        action: row.action,
        role_affected: row.role_affected,
        success: row.success,
        reason: row.reason,
        ip_address: row.ip_address,
        user_agent: row.user_agent,
        metadata: row.metadata,
        created_at: row.created_at,
      }));

      setState({
        entries,
        loading: false,
        error: null,
        // NOTE: This represents the count of fetched entries, not total in DB.
        // For proper pagination UX, implement a COUNT(*) OVER() window function
        // in the RPC or a separate count RPC. Current value is sufficient for
        // "load more" patterns but not for displaying "X of Y" total counts.
        totalCount: entries.length,
      });
    } catch (err) {
      console.error('Unexpected error:', err);
      setState({
        entries: [],
        loading: false,
        error: err instanceof Error ? err.message : 'Unknown error',
        totalCount: 0,
      });
    }
  }, []);

  const refresh = useCallback(async () => {
    await fetchLogs(lastFilters);
  }, [fetchLogs, lastFilters]);

  return {
    ...state,
    fetchLogs,
    refresh,
  };
};
