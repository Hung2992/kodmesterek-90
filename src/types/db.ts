/**
 * Database types - centralized export from Supabase generated types
 * Use these for type-safe database operations
 */

import { Database } from '@/integrations/supabase/types';

// Table types shorthand
export type Tables = Database['public']['Tables'];

// ===========================================
// HR MODULE TYPES
// ===========================================
export type TimeEntry = Tables['time_entries']['Row'];
export type TimeEntryInsert = Tables['time_entries']['Insert'];
export type TimeEntryUpdate = Tables['time_entries']['Update'];

export type LeaveRequest = Tables['leave_requests']['Row'];
export type LeaveRequestInsert = Tables['leave_requests']['Insert'];
export type LeaveRequestUpdate = Tables['leave_requests']['Update'];

export type LeaveBalance = Tables['leave_balances']['Row'];
export type LeaveBalanceInsert = Tables['leave_balances']['Insert'];
export type LeaveBalanceUpdate = Tables['leave_balances']['Update'];

export type PerformanceReview = Tables['performance_reviews']['Row'];
export type PerformanceReviewInsert = Tables['performance_reviews']['Insert'];
export type PerformanceReviewUpdate = Tables['performance_reviews']['Update'];

export type PayrollRecord = Tables['payroll_records']['Row'];
export type PayrollRecordInsert = Tables['payroll_records']['Insert'];
export type PayrollRecordUpdate = Tables['payroll_records']['Update'];

// ===========================================
// INVENTORY MODULE TYPES
// ===========================================
export type Warehouse = Tables['warehouses']['Row'];
export type WarehouseInsert = Tables['warehouses']['Insert'];
export type WarehouseUpdate = Tables['warehouses']['Update'];

export type InventoryProduct = Tables['inventory_products']['Row'];
export type InventoryProductInsert = Tables['inventory_products']['Insert'];
export type InventoryProductUpdate = Tables['inventory_products']['Update'];

export type InventoryStock = Tables['inventory_stock']['Row'];
export type InventoryStockInsert = Tables['inventory_stock']['Insert'];
export type InventoryStockUpdate = Tables['inventory_stock']['Update'];

export type InventoryMovement = Tables['inventory_movements']['Row'];
export type InventoryMovementInsert = Tables['inventory_movements']['Insert'];
export type InventoryMovementUpdate = Tables['inventory_movements']['Update'];

// ===========================================
// CRM MODULE TYPES
// ===========================================
export type CRMContact = Tables['crm_contacts']['Row'];
export type CRMContactInsert = Tables['crm_contacts']['Insert'];
export type CRMContactUpdate = Tables['crm_contacts']['Update'];

export type CRMLead = Tables['crm_leads']['Row'];
export type CRMLeadInsert = Tables['crm_leads']['Insert'];
export type CRMLeadUpdate = Tables['crm_leads']['Update'];

export type CRMDeal = Tables['crm_deals']['Row'];
export type CRMDealInsert = Tables['crm_deals']['Insert'];
export type CRMDealUpdate = Tables['crm_deals']['Update'];

export type CRMActivity = Tables['crm_activities']['Row'];
export type CRMActivityInsert = Tables['crm_activities']['Insert'];
export type CRMActivityUpdate = Tables['crm_activities']['Update'];

// ===========================================
// MARKETING MODULE TYPES
// ===========================================
export type EmailCampaign = Tables['email_campaigns']['Row'];
export type EmailCampaignInsert = Tables['email_campaigns']['Insert'];
export type EmailCampaignUpdate = Tables['email_campaigns']['Update'];

export type EmailCampaignSubscriber = Tables['email_campaign_subscribers']['Row'];
export type EmailCampaignSubscriberInsert = Tables['email_campaign_subscribers']['Insert'];
export type EmailCampaignSubscriberUpdate = Tables['email_campaign_subscribers']['Update'];

// ===========================================
// LOGISTICS MODULE TYPES
// ===========================================
export type Shipment = Tables['shipments']['Row'];
export type ShipmentInsert = Tables['shipments']['Insert'];
export type ShipmentUpdate = Tables['shipments']['Update'];

// ===========================================
// RELATION TYPES (with joined data)
// ===========================================
export interface InventoryStockWithRelations extends InventoryStock {
  inventory_products: InventoryProduct | null;
  warehouses: Warehouse | null;
}

export interface InventoryMovementWithRelations extends InventoryMovement {
  inventory_products: InventoryProduct | null;
  warehouses: Warehouse | null;
}

export interface CRMLeadWithRelations extends CRMLead {
  crm_contacts: CRMContact | null;
}

export interface CRMDealWithRelations extends CRMDeal {
  crm_contacts: CRMContact | null;
  crm_leads: CRMLead | null;
}

export interface CRMActivityWithRelations extends CRMActivity {
  crm_contacts: CRMContact | null;
  crm_leads: CRMLead | null;
  crm_deals: CRMDeal | null;
}

// ===========================================
// ENUM TYPES
// ===========================================
export type LeaveType = 'annual' | 'sick' | 'unpaid' | 'maternity' | 'paternity' | 'other';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type MovementType = 'in' | 'out' | 'transfer' | 'adjustment' | 'return';
export type DealStage = 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';
export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused' | 'cancelled';
export type ShipmentStatus = 'pending' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed' | 'returned';
