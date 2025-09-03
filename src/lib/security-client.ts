import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { z } from 'zod';
import { 
  safeParse,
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

// Error handling utility
function handleSupabaseError(error: any, operation: string) {
  console.error(`Security client error during ${operation}:`, error);
  toast({
    title: "Security operation failed",
    description: `Failed to ${operation}: ${error.message}`,
    variant: "destructive",
  });
  throw error;
}

export class SecurityClient {
  // ======================
  // MACHINES
  // ======================
  
  static async getMachines(): Promise<Machine[]> {
    try {
      const { data, error } = await supabase
        .from('machines' as any)
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return safeParse(machinesSchema, data || [], 'getMachines') as Machine[];
    } catch (error) {
      handleSupabaseError(error, 'fetch machines');
      return [];
    }
  }

  static async createMachine(input: CreateMachineInput): Promise<Machine> {
    try {
      const validInput = safeParse(createMachineSchema, input, 'createMachine input');
      
      const { data, error } = await supabase
        .from('machines' as any)
        .insert(validInput)
        .select()
        .single();

      if (error) throw error;
      
      const machine = safeParse(machineSchema, data, 'createMachine response') as Machine;
      
      toast({
        title: "✅ Machine created",
        description: `Machine "${machine.name}" has been created successfully.`,
      });
      
      return machine;
    } catch (error) {
      handleSupabaseError(error, 'create machine');
      throw error;
    }
  }

  static async getMachine(machineId: string): Promise<Machine | null> {
    try {
      const { data, error } = await supabase
        .from('machines' as any)
        .select('*')
        .eq('id', machineId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }
      
      return safeParse(machineSchema, data, 'getMachine') as Machine;
    } catch (error) {
      handleSupabaseError(error, 'fetch machine');
      return null;
    }
  }

  // ======================
  // MACHINE STATUS
  // ======================

  static async getMachineStatuses(machineId?: string): Promise<MachineStatusRecord[]> {
    try {
      let query = supabase
        .from('machine_status' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (machineId) {
        query = query.eq('machine_id', machineId);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      return safeParse(machineStatusesSchema, data || [], 'getMachineStatuses') as MachineStatusRecord[];
    } catch (error) {
      handleSupabaseError(error, 'fetch machine statuses');
      return [];
    }
  }

  static async updateMachineStatus(input: UpdateMachineStatusInput): Promise<MachineStatusRecord> {
    try {
      const validInput = safeParse(updateMachineStatusSchema, input, 'updateMachineStatus input');
      
      const { data, error } = await supabase
        .from('machine_status' as any)
        .insert({
          machine_id: validInput.machine_id,
          status: validInput.status,
          metrics: validInput.metrics,
          last_seen_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return safeParse(machineStatusRecordSchema, data, 'updateMachineStatus response') as MachineStatusRecord;
    } catch (error) {
      handleSupabaseError(error, 'update machine status');
      throw error;
    }
  }

  static async getLatestMachineStatus(machineId: string): Promise<MachineStatusRecord | null> {
    try {
      const { data, error } = await supabase
        .from('machine_status' as any)
        .select('*')
        .eq('machine_id', machineId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }
      
      return safeParse(machineStatusRecordSchema, data, 'getLatestMachineStatus') as MachineStatusRecord;
    } catch (error) {
      handleSupabaseError(error, 'fetch latest machine status');
      return null;
    }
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
    try {
      let query = supabase
        .from('security_alerts' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (options?.unresolved) {
        query = query.eq('is_resolved', false);
      }
      if (options?.machineId) {
        query = query.eq('machine_id', options.machineId);
      }
      if (options?.severity) {
        query = query.eq('severity', options.severity);
      }
      if (options?.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      return safeParse(securityAlertsSchema, data || [], 'getSecurityAlerts') as SecurityAlert[];
    } catch (error) {
      handleSupabaseError(error, 'fetch security alerts');
      return [];
    }
  }

  static async getActiveAlertsWithMachines(): Promise<AlertWithMachine[]> {
    try {
      const { data, error } = await supabase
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

      if (error) throw error;
      return safeParse(z.array(alertWithMachineSchema), data || [], 'getActiveAlertsWithMachines') as AlertWithMachine[];
    } catch (error) {
      handleSupabaseError(error, 'fetch active alerts with machines');
      return [];
    }
  }

  static async createAlert(input: CreateAlertInput): Promise<SecurityAlert> {
    try {
      const validInput = safeParse(createAlertSchema, input, 'createAlert input');
      
      const { data, error } = await supabase
        .from('security_alerts' as any)
        .insert(validInput)
        .select()
        .single();

      if (error) throw error;
      
      const alert = safeParse(securityAlertSchema, data, 'createAlert response') as SecurityAlert;
      
      toast({
        title: "🚨 Security alert created",
        description: `Alert "${alert.title}" has been created.`,
        variant: alert.severity === 'critical' || alert.severity === 'high' ? 'destructive' : 'default',
      });
      
      return alert;
    } catch (error) {
      handleSupabaseError(error, 'create alert');
      throw error;
    }
  }

  static async getAlert(alertId: number): Promise<SecurityAlert | null> {
    try {
      const { data, error } = await supabase
        .from('security_alerts' as any)
        .select('*')
        .eq('id', alertId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }
      
      return safeParse(securityAlertSchema, data, 'getAlert') as SecurityAlert;
    } catch (error) {
      handleSupabaseError(error, 'fetch alert');
      return null;
    }
  }

  // ======================
  // ALERT ACTIONS
  // ====================== 

  static async getAlertActions(alertId: number): Promise<AlertActionRecord[]> {
    try {
      const { data, error } = await supabase
        .from('alert_actions' as any)
        .select('*')
        .eq('alert_id', alertId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return safeParse(alertActionsSchema, data || [], 'getAlertActions') as AlertActionRecord[];
    } catch (error) {
      handleSupabaseError(error, 'fetch alert actions');
      return [];
    }
  }

  static async createAlertAction(input: CreateActionInput): Promise<AlertActionRecord> {
    try {
      const validInput = safeParse(createActionSchema, input, 'createAlertAction input');
      
      const { data, error } = await supabase
        .from('alert_actions' as any)
        .insert(validInput)
        .select()
        .single();

      if (error) throw error;
      
      const action = safeParse(alertActionRecordSchema, data, 'createAlertAction response') as AlertActionRecord;
      
      toast({
        title: "✅ Alert action recorded",
        description: `Alert has been ${action.action}d successfully.`,
      });
      
      return action;
    } catch (error) {
      handleSupabaseError(error, 'create alert action');
      throw error;
    }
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
    try {
      const { data: alertData, error: alertError } = await supabase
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
        .single();

      if (alertError) {
        if (alertError.code === 'PGRST116') return null; // Not found
        throw alertError;
      }

      const { data: actionsData, error: actionsError } = await supabase
        .from('alert_actions' as any)
        .select('*')
        .eq('alert_id', alertId)
        .order('created_at', { ascending: false });

      if (actionsError) throw actionsError;

      const drilldown = { 
        alert: alertData, 
        actions: actionsData || [] 
      };

      return safeParse(alertDrilldownSchema, drilldown, 'getAlertDrilldown') as AlertDrilldown;
    } catch (error) {
      handleSupabaseError(error, 'get alert drilldown');
      return null;
    }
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
    try {
      let query = supabase
        .from('audit_logs' as any)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(options?.limit || 50);

      if (options?.offset) {
        query = query.range(options.offset, options.offset + (options?.limit || 50) - 1);
      }
      if (options?.resourceType) {
        query = query.eq('resource_type', options.resourceType);
      }
      if (options?.action) {
        query = query.ilike('action', `%${options.action}%`);
      }
      if (options?.userId) {
        query = query.eq('user_id', options.userId);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      return safeParse(auditLogsSchema, data || [], 'getAuditLogs') as AuditLogRecord[];
    } catch (error) {
      handleSupabaseError(error, 'fetch audit logs');
      return [];
    }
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