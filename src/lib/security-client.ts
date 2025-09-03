import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import type {
  Machine,
  MachineStatusRecord,
  SecurityAlert,
  AlertActionRecord,
  CreateMachineInput,
  UpdateMachineStatusInput,
  CreateAlertInput,
  CreateActionInput,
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
  // Machines - using any type for now until migration is deployed
  static async getMachines(): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('machines' as any)
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      handleSupabaseError(error, 'fetch machines');
      return [];
    }
  }

  static async createMachine(input: CreateMachineInput): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('machines' as any)
        .insert(input)
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Machine created",
        description: `Machine "${input.name}" has been created successfully.`,
      });
      
      return data;
    } catch (error) {
      handleSupabaseError(error, 'create machine');
    }
  }

  // Security Alerts
  static async getSecurityAlerts(options?: {
    unresolved?: boolean;
    machineId?: string;
    severity?: string;
  }): Promise<any[]> {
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

      const { data, error } = await query;
      if (error) throw error;
      
      return data || [];
    } catch (error) {
      handleSupabaseError(error, 'fetch security alerts');
      return [];
    }
  }

  static async getActiveAlertsWithMachines(): Promise<any[]> {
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
      return data || [];
    } catch (error) {
      handleSupabaseError(error, 'fetch active alerts with machines');
      return [];
    }
  }

  static async createAlert(input: CreateAlertInput): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('security_alerts' as any)
        .insert(input)
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Security alert created",
        description: `Alert "${input.title}" has been created.`,
        variant: input.severity === 'critical' || input.severity === 'high' ? 'destructive' : 'default',
      });
      
      return data;
    } catch (error) {
      handleSupabaseError(error, 'create alert');
    }
  }

  // Alert Actions
  static async getAlertActions(alertId: number): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('alert_actions' as any)
        .select('*')
        .eq('alert_id', alertId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      handleSupabaseError(error, 'fetch alert actions');
      return [];
    }
  }

  static async createAlertAction(input: CreateActionInput): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('alert_actions' as any)
        .insert(input)
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Alert action recorded",
        description: `Alert has been ${input.action}d successfully.`,
      });
      
      return data;
    } catch (error) {
      handleSupabaseError(error, 'create alert action');
    }
  }

  // Convenience methods for common actions
  static async acknowledgeAlert(alertId: number): Promise<any> {
    return this.createAlertAction({
      alert_id: alertId,
      action: 'acknowledge',
      details: {},
    });
  }

  static async resolveAlert(alertId: number, details: Record<string, unknown> = {}): Promise<any> {
    return this.createAlertAction({
      alert_id: alertId,
      action: 'resolve',
      details,
    });
  }

  // Machine Status
  static async getMachineStatuses(machineId?: string): Promise<any[]> {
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
      
      return data || [];
    } catch (error) {
      handleSupabaseError(error, 'fetch machine statuses');
      return [];
    }
  }

  static async updateMachineStatus(input: UpdateMachineStatusInput): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('machine_status' as any)
        .insert({
          machine_id: input.machine_id,
          status: input.status,
          metrics: input.metrics,
          last_seen_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      handleSupabaseError(error, 'update machine status');
    }
  }

  // Drill-down query
  static async getAlertDrilldown(alertId: number): Promise<any> {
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

      if (alertError) throw alertError;

      const { data: actionsData, error: actionsError } = await supabase
        .from('alert_actions' as any)
        .select('*')
        .eq('alert_id', alertId)
        .order('created_at', { ascending: false });

      if (actionsError) throw actionsError;

      return { 
        alert: alertData, 
        actions: actionsData || [] 
      };
    } catch (error) {
      handleSupabaseError(error, 'get alert drilldown');
    }
  }

  // Audit Logs (admin/analyst only)
  static async getAuditLogs(options?: {
    resourceType?: string;
    action?: string;
    limit?: number;
  }): Promise<any[]> {
    try {
      let query = supabase
        .from('audit_logs' as any)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(options?.limit || 50);

      if (options?.resourceType) {
        query = query.eq('resource_type', options.resourceType);
      }
      if (options?.action) {
        query = query.ilike('action', `%${options.action}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      return data || [];
    } catch (error) {
      handleSupabaseError(error, 'fetch audit logs');
      return [];
    }
  }
}