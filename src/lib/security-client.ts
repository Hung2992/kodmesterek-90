import { toast } from '@/hooks/use-toast';
import { z } from 'zod';
import { SupabaseQueryWrapper } from './supabase-query-wrapper';
import { 
  machineSchema,
  machineStatusRecordSchema,
  securityAlertSchema,
  alertActionRecordSchema,
  auditLogSchema,
  createMachineSchema,
  updateMachineStatusSchema,
  createAlertSchema,
  createActionSchema,
  machinesSchema,
  machineStatusesSchema,
  securityAlertsSchema,
  alertActionsSchema,
  auditLogsSchema,
  alertWithMachineSchema,
  alertDrilldownSchema,
} from '@/schemas/security';
import type {
  Machine,
  MachineStatusRecord,
  SecurityAlert,
  AlertActionRecord,
  AuditLogRecord,
  CreateMachineInput,
  UpdateMachineStatusInput,
  CreateAlertInput,
  CreateActionInput,
  AlertWithMachine,
  AlertDrilldown,
} from '@/types/security';

export class SecurityClient {
  // ======================
  // MACHINES
  // ======================
  
  static async getMachines(): Promise<Machine[]> {
    return SupabaseQueryWrapper.select(
      'machines',
      machinesSchema,
      'getMachines',
      (query) => query.order('created_at', { ascending: false })
    ) as Promise<Machine[]>;
  }

  static async createMachine(input: CreateMachineInput): Promise<Machine> {
    return SupabaseQueryWrapper.insert(
      'machines',
      createMachineSchema,
      machineSchema,
      input,
      'createMachine',
      (machine: Machine) => {
        toast({
          title: "✅ Machine created",
          description: `Machine "${machine.name}" has been created successfully.`,
        });
      }
    ) as Promise<Machine>;
  }

  static async getMachine(machineId: string): Promise<Machine | null> {
    return SupabaseQueryWrapper.selectSingle(
      'machines',
      machineSchema,
      'getMachine',
      (query) => query.eq('id', machineId)
    ) as Promise<Machine | null>;
  }

  // ======================
  // MACHINE STATUS
  // ======================

  static async getMachineStatuses(machineId?: string): Promise<MachineStatusRecord[]> {
    return SupabaseQueryWrapper.select(
      'machine_status',
      machineStatusesSchema,
      'getMachineStatuses',
      (query) => {
        let q = query.order('created_at', { ascending: false });
        if (machineId) {
          q = q.eq('machine_id', machineId);
        }
        return q;
      }
    ) as Promise<MachineStatusRecord[]>;
  }

  static async updateMachineStatus(input: UpdateMachineStatusInput): Promise<MachineStatusRecord> {
    const insertData = {
      machine_id: input.machine_id,
      status: input.status,
      metrics: input.metrics,
      last_seen_at: new Date().toISOString(),
    };

    return SupabaseQueryWrapper.insert(
      'machine_status',
      updateMachineStatusSchema,
      machineStatusRecordSchema,
      insertData,
      'updateMachineStatus'
    ) as Promise<MachineStatusRecord>;
  }

  static async getLatestMachineStatus(machineId: string): Promise<MachineStatusRecord | null> {
    return SupabaseQueryWrapper.selectSingle(
      'machine_status',
      machineStatusRecordSchema,
      'getLatestMachineStatus',
      (query) => query
        .eq('machine_id', machineId)
        .order('created_at', { ascending: false })
        .limit(1)
    ) as Promise<MachineStatusRecord | null>;
  }

  // ======================
  // SECURITY ALERTS
  // ======================
  
  static async getSecurityAlerts(options?: {
    unresolved?: boolean;
    machineId?: string;
    severity?: string;
    limit?: number;
  }): Promise<SecurityAlert[]> {
    return SupabaseQueryWrapper.select(
      'security_alerts',
      securityAlertsSchema,
      'getSecurityAlerts',
      (query) => {
        let q = query.order('created_at', { ascending: false });
        if (options?.unresolved) {
          q = q.eq('is_resolved', false);
        }
        if (options?.machineId) {
          q = q.eq('machine_id', options.machineId);
        }
        if (options?.severity) {
          q = q.eq('severity', options.severity);
        }
        if (options?.limit) {
          q = q.limit(options.limit);
        }
        return q;
      }
    ) as Promise<SecurityAlert[]>;
  }

  static async getActiveAlertsWithMachines(): Promise<AlertWithMachine[]> {
    return SupabaseQueryWrapper.customQuery(
      z.array(alertWithMachineSchema),
      'getActiveAlertsWithMachines',
      async () => {
        const { supabase } = await import('@/integrations/supabase/client');
        return supabase
          .from('security_alerts' as any)
          .select(`
            *,
            machines (
              name,
              type,
              location
            )
          `)
          .eq('is_resolved', false)
          .order('created_at', { ascending: false });
      }
    ) as Promise<AlertWithMachine[]>;
  }

  static async createAlert(input: CreateAlertInput): Promise<SecurityAlert> {
    return SupabaseQueryWrapper.insert(
      'security_alerts',
      createAlertSchema,
      securityAlertSchema,
      input,
      'createAlert',
      (alert: SecurityAlert) => {
        toast({
          title: "🚨 Security alert created",
          description: `Alert "${alert.title}" has been created.`,
          variant: alert.severity === 'critical' || alert.severity === 'high' ? 'destructive' : 'default',
        });
      }
    ) as Promise<SecurityAlert>;
  }

  static async getAlert(alertId: number): Promise<SecurityAlert | null> {
    return SupabaseQueryWrapper.selectSingle(
      'security_alerts',
      securityAlertSchema,
      'getAlert',
      (query) => query.eq('id', alertId)
    ) as Promise<SecurityAlert | null>;
  }

  // ======================
  // ALERT ACTIONS
  // ====================== 

  static async getAlertActions(alertId: number): Promise<AlertActionRecord[]> {
    return SupabaseQueryWrapper.select(
      'alert_actions',
      alertActionsSchema,
      'getAlertActions',
      (query) => query
        .eq('alert_id', alertId)
        .order('created_at', { ascending: false })
    ) as Promise<AlertActionRecord[]>;
  }

  static async createAlertAction(input: CreateActionInput): Promise<AlertActionRecord> {
    return SupabaseQueryWrapper.insert(
      'alert_actions',
      createActionSchema,
      alertActionRecordSchema,
      input,
      'createAlertAction',
      (action: AlertActionRecord) => {
        toast({
          title: "✅ Alert action recorded",
          description: `Alert has been ${action.action}d successfully.`,
        });
      }
    ) as Promise<AlertActionRecord>;
  }

  // Convenience methods for common actions
  static async acknowledgeAlert(alertId: number, details: Record<string, unknown> = {}): Promise<AlertActionRecord> {
    return this.createAlertAction({
      alert_id: alertId,
      action: 'acknowledge',
      details,
    });
  }

  static async resolveAlert(alertId: number, details: Record<string, unknown> = {}): Promise<AlertActionRecord> {
    return this.createAlertAction({
      alert_id: alertId,
      action: 'resolve',
      details,
    });
  }

  static async reopenAlert(alertId: number, details: Record<string, unknown> = {}): Promise<AlertActionRecord> {
    return this.createAlertAction({
      alert_id: alertId,
      action: 'reopen',
      details,
    });
  }

  static async assignAlert(alertId: number, assigneeId: string, details: Record<string, unknown> = {}): Promise<AlertActionRecord> {
    return this.createAlertAction({
      alert_id: alertId,
      action: 'assign',
      details: { ...details, assignee_id: assigneeId },
    });
  }

  static async commentOnAlert(alertId: number, comment: string, details: Record<string, unknown> = {}): Promise<AlertActionRecord> {
    return this.createAlertAction({
      alert_id: alertId,
      action: 'comment',
      details: { ...details, comment },
    });
  }

  // ======================
  // DRILL-DOWN QUERIES
  // ======================

  static async getAlertDrilldown(alertId: number): Promise<AlertDrilldown | null> {
    return SupabaseQueryWrapper.customQuery(
      alertDrilldownSchema,
      'getAlertDrilldown',
      async () => {
        const { supabase } = await import('@/integrations/supabase/client');
        
        const [alertResult, actionsResult] = await Promise.all([
          supabase
            .from('security_alerts' as any)
            .select(`
              *,
              machines (
                name,
                type,
                location
              )
            `)
            .eq('id', alertId)
            .single(),
          supabase
            .from('alert_actions' as any)
            .select('*')
            .eq('alert_id', alertId)
            .order('created_at', { ascending: false })
        ]);

        if (alertResult.error) {
          if (alertResult.error.code === 'PGRST116') {
            return { data: null, error: null };
          }
          throw alertResult.error;
        }

        if (actionsResult.error) throw actionsResult.error;

        return {
          data: {
            alert: alertResult.data,
            actions: actionsResult.data || []
          },
          error: null
        };
      }
    ) as Promise<AlertDrilldown | null>;
  }

  // ======================
  // AUDIT LOGS (Admin/Analyst only)
  // ======================

  static async getAuditLogs(options?: {
    resourceType?: string;
    action?: string;
    userId?: string;
    limit?: number;
    offset?: number;
  }): Promise<AuditLogRecord[]> {
    return SupabaseQueryWrapper.select(
      'audit_logs',
      auditLogsSchema,
      'getAuditLogs',
      (query) => {
        let q = query
          .order('created_at', { ascending: false })
          .limit(options?.limit || 50);

        if (options?.offset) {
          q = q.range(options.offset, options.offset + (options?.limit || 50) - 1);
        }
        if (options?.resourceType) {
          q = q.eq('resource_type', options.resourceType);
        }
        if (options?.action) {
          q = q.ilike('action', `%${options.action}%`);
        }
        if (options?.userId) {
          q = q.eq('user_id', options.userId);
        }

        return q;
      }
    ) as Promise<AuditLogRecord[]>;
  }

  // ======================
  // UTILITY METHODS
  // ======================

  static async getSecuritySummary(): Promise<{
    totalMachines: number;
    onlineMachines: number;
    offlineMachines: number;
    totalAlerts: number;
    criticalAlerts: number;
    unresolvedAlerts: number;
  }> {
    try {
      const [machines, alerts] = await Promise.all([
        this.getMachines(),
        this.getSecurityAlerts({ limit: 1000 }) // Get all alerts for summary
      ]);

      // Get latest status for each machine
      const machineStatuses = await Promise.all(
        machines.map(machine => this.getLatestMachineStatus(machine.id))
      );

      const onlineMachines = machineStatuses.filter(status => status?.status === 'online').length;
      const offlineMachines = machineStatuses.filter(status => status?.status === 'offline').length;

      return {
        totalMachines: machines.length,
        onlineMachines,
        offlineMachines,
        totalAlerts: alerts.length,
        criticalAlerts: alerts.filter(alert => alert.severity === 'critical').length,
        unresolvedAlerts: alerts.filter(alert => !alert.is_resolved).length,
      };
    } catch (error) {
      console.error('Failed to get security summary:', error);
      return {
        totalMachines: 0,
        onlineMachines: 0,
        offlineMachines: 0,
        totalAlerts: 0,
        criticalAlerts: 0,
        unresolvedAlerts: 0,
      };
    }
  }
}