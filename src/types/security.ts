// Security domain types
export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type MachineStatus = 'online' | 'warning' | 'maintenance' | 'offline';
export type MachineType = 'server' | 'production' | 'testing' | 'backup';
export type AlertAction = 'acknowledge' | 'resolve' | 'reopen' | 'assign' | 'comment';

export interface Machine {
  id: string;
  name: string;
  type: MachineType;
  location?: string;
  created_at: string;
  created_by?: string;
}

export interface MachineStatusRecord {
  id: number;
  machine_id: string;
  status: MachineStatus;
  last_seen_at: string;
  metrics: Record<string, unknown>;
  created_at: string;
}

export interface SecurityAlert {
  id: number;
  machine_id: string;
  alert_type: string;
  severity: Severity;
  title: string;
  description?: string;
  metadata: Record<string, unknown>;
  is_acknowledged: boolean;
  is_resolved: boolean;
  created_at: string;
  created_by?: string;
}

export interface AlertActionRecord {
  id: number;
  alert_id: number;
  action: AlertAction;
  actor_user_id?: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface AuditLogRecord {
  id: number;
  actor_user_id?: string;
  actor_display_name?: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  target_user_id?: string;
  target_display_name?: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  success: boolean;
  error_message?: string;
  created_at: string;
}

// Input types for mutations
export interface CreateMachineInput {
  id: string;
  name: string;
  type: MachineType;
  location?: string;
}

export interface UpdateMachineStatusInput {
  machine_id: string;
  status: MachineStatus;
  metrics: Record<string, unknown>;
}

export interface CreateAlertInput {
  machine_id: string;
  alert_type: string;
  severity: Severity;
  title: string;
  description?: string;
  metadata: Record<string, unknown>;
}

export interface CreateActionInput {
  alert_id: number;
  action: AlertAction;
  details: Record<string, unknown>;
}

// UI-specific enriched types
export interface AlertWithMachine extends SecurityAlert {
  machines?: {
    name: string;
    type: MachineType;
    location?: string;
  };
}

export interface AlertDrilldown {
  alert: AlertWithMachine;
  actions: AlertActionRecord[];
}