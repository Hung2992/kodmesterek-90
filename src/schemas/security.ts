import { z } from 'zod';
import { toast } from '@/hooks/use-toast';

// Base enums and primitives
export const severitySchema = z.enum(['low', 'medium', 'high', 'critical']);
export const machineStatusEnum = z.enum(['online', 'warning', 'maintenance', 'offline']);
export const machineTypeSchema = z.enum(['server', 'production', 'testing', 'backup']);
export const alertActionSchema = z.enum(['acknowledge', 'resolve', 'reopen', 'assign', 'comment']);

// Safe parse helper with error handling
export function safeParse<T>(
  schema: z.ZodType<T>,
  data: unknown,
  context: string
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`❌ Validation failed in ${context}:`, result.error);
    toast({
      title: "Data validation error",
      description: `Invalid data received from server in ${context}`,
      variant: "destructive",
    });
    throw new Error(`Validation failed in ${context}: ${result.error.message}`);
  }
  return result.data;
}

// Database schemas
export const machineSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: machineTypeSchema,
  location: z.string().nullable().optional(),
  created_at: z.string(),
  created_by: z.string().uuid().nullable().optional(),
});

export const machineStatusRecordSchema = z.object({
  id: z.number().int().positive(),
  machine_id: z.string().min(1),
  status: machineStatusEnum,
  last_seen_at: z.string(),
  metrics: z.record(z.unknown()).default({}),
  created_at: z.string(),
});

export const securityAlertSchema = z.object({
  id: z.number().int().positive(),
  machine_id: z.string().min(1),
  alert_type: z.string().min(1),
  severity: severitySchema,
  title: z.string().min(1),
  description: z.string().nullable().optional(),
  metadata: z.record(z.unknown()).default({}),
  is_acknowledged: z.boolean(),
  is_resolved: z.boolean(),
  created_at: z.string(),
  created_by: z.string().uuid().nullable().optional(),
});

export const alertActionRecordSchema = z.object({
  id: z.number().int().positive(),
  alert_id: z.number().int().positive(),
  action: alertActionSchema,
  actor_user_id: z.string().uuid().nullable().optional(),
  details: z.record(z.unknown()).default({}),
  created_at: z.string(),
});

export const auditLogSchema = z.object({
  id: z.number().int().positive(),
  user_id: z.string().uuid().nullable().optional(),
  actor_display_name: z.string().nullable().optional(),
  action: z.string().min(1),
  resource_type: z.string().min(1),
  resource_id: z.string().nullable().optional(),
  target_user_id: z.string().uuid().nullable().optional(),
  target_display_name: z.string().nullable().optional(),
  old_values: z.record(z.unknown()).nullable().optional(),
  new_values: z.record(z.unknown()).nullable().optional(),
  metadata: z.record(z.unknown()).nullable().optional(),
  success: z.boolean(),
  error_message: z.string().nullable().optional(),
  created_at: z.string(),
});

// Input schemas for mutations
export const createMachineSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: machineTypeSchema,
  location: z.string().optional(),
});

export const updateMachineStatusSchema = z.object({
  machine_id: z.string().min(1),
  status: machineStatusEnum,
  metrics: z.record(z.unknown()).default({}),
});

export const createAlertSchema = z.object({
  machine_id: z.string().min(1),
  alert_type: z.string().min(1),
  severity: severitySchema,
  title: z.string().min(1),
  description: z.string().optional(),
  metadata: z.record(z.unknown()).default({}),
});

export const createActionSchema = z.object({
  alert_id: z.number().int().positive(),
  action: alertActionSchema,
  details: z.record(z.unknown()).default({}),
});

// Array schemas
export const machinesSchema = z.array(machineSchema);
export const machineStatusesSchema = z.array(machineStatusRecordSchema);
export const securityAlertsSchema = z.array(securityAlertSchema);
export const alertActionsSchema = z.array(alertActionRecordSchema);
export const auditLogsSchema = z.array(auditLogSchema);

// Enriched schemas for UI
export const alertWithMachineSchema = securityAlertSchema.extend({
  machines: z.object({
    name: z.string(),
    type: machineTypeSchema,
    location: z.string().nullable().optional(),
  }).nullable().optional(),
});

export const alertDrilldownSchema = z.object({
  alert: alertWithMachineSchema,
  actions: alertActionsSchema,
});

// Export types inferred from schemas
export type CreateMachineInput = z.infer<typeof createMachineSchema>;
export type UpdateMachineStatusInput = z.infer<typeof updateMachineStatusSchema>;
export type CreateAlertInput = z.infer<typeof createAlertSchema>;
export type CreateActionInput = z.infer<typeof createActionSchema>;