-- =====================================================
-- FULL ERP DATABASE MIGRATION - Part 2: Tables, RLS, Triggers
-- HR, Inventory, CRM, Marketing, Logistics
-- =====================================================

-- =====================================================
-- HR MODULE: Time Tracking
-- =====================================================

CREATE TABLE IF NOT EXISTS public.time_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  start_time TIME NOT NULL,
  end_time TIME,
  break_minutes INTEGER DEFAULT 0,
  project_id UUID,
  task_description TEXT,
  billable BOOLEAN DEFAULT true,
  hourly_rate NUMERIC(10,2),
  total_hours NUMERIC(5,2) GENERATED ALWAYS AS (
    CASE 
      WHEN end_time IS NOT NULL THEN 
        ROUND(EXTRACT(EPOCH FROM (end_time - start_time)) / 3600 - (break_minutes::NUMERIC / 60), 2)
      ELSE NULL 
    END
  ) STORED,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.time_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own time entries" ON public.time_entries
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'hr_manager'));

CREATE POLICY "Users can create own time entries" ON public.time_entries
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pending entries" ON public.time_entries
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "HR can manage all time entries" ON public.time_entries
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'hr_manager'));

CREATE INDEX IF NOT EXISTS idx_time_entries_user_date_project ON public.time_entries(user_id, date, project_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_org_date ON public.time_entries(organization_id, date);

-- =====================================================
-- HR MODULE: Leave Management
-- =====================================================

CREATE TABLE IF NOT EXISTS public.leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  leave_type TEXT NOT NULL CHECK (leave_type IN ('annual', 'sick', 'personal', 'maternity', 'paternity', 'unpaid', 'other')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days_count NUMERIC(4,1) NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  review_notes TEXT,
  attachment_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT valid_date_range CHECK (end_date >= start_date)
);

ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own leave requests" ON public.leave_requests
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'hr_manager'));

CREATE POLICY "Users can create own leave requests" ON public.leave_requests
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can cancel own pending requests" ON public.leave_requests
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "HR can manage all leave requests" ON public.leave_requests
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'hr_manager'));

CREATE INDEX IF NOT EXISTS idx_leave_requests_user_dates ON public.leave_requests(user_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON public.leave_requests(status) WHERE status = 'pending';

-- =====================================================
-- HR MODULE: Leave Balances
-- =====================================================

CREATE TABLE IF NOT EXISTS public.leave_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),
  annual_allowance NUMERIC(4,1) DEFAULT 20,
  used_annual NUMERIC(4,1) DEFAULT 0,
  sick_allowance NUMERIC(4,1) DEFAULT 10,
  used_sick NUMERIC(4,1) DEFAULT 0,
  carried_over NUMERIC(4,1) DEFAULT 0,
  remaining_days NUMERIC(4,1) GENERATED ALWAYS AS (annual_allowance + carried_over - used_annual) STORED,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, year)
);

ALTER TABLE public.leave_balances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own leave balances" ON public.leave_balances
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'hr_manager'));

CREATE POLICY "HR can manage leave balances" ON public.leave_balances
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'hr_manager'));

-- =====================================================
-- HR MODULE: Performance Reviews
-- =====================================================

CREATE TABLE IF NOT EXISTS public.performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  review_period_start DATE NOT NULL,
  review_period_end DATE NOT NULL,
  overall_rating INTEGER CHECK (overall_rating BETWEEN 1 AND 5),
  performance_rating INTEGER CHECK (performance_rating BETWEEN 1 AND 5),
  communication_rating INTEGER CHECK (communication_rating BETWEEN 1 AND 5),
  teamwork_rating INTEGER CHECK (teamwork_rating BETWEEN 1 AND 5),
  goals_achieved TEXT,
  strengths TEXT,
  areas_for_improvement TEXT,
  goals_next_period TEXT,
  employee_comments TEXT,
  reviewer_comments TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'acknowledged', 'completed')),
  submitted_at TIMESTAMPTZ,
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.performance_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reviews" ON public.performance_reviews
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = reviewer_id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'hr_manager'));

CREATE POLICY "Reviewers can manage assigned reviews" ON public.performance_reviews
  FOR ALL TO authenticated
  USING (auth.uid() = reviewer_id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'hr_manager'));

CREATE INDEX IF NOT EXISTS idx_performance_reviews_user ON public.performance_reviews(user_id, review_period_end DESC);

-- =====================================================
-- HR MODULE: Payroll Records
-- =====================================================

CREATE TABLE IF NOT EXISTS public.payroll_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  pay_period_start DATE NOT NULL,
  pay_period_end DATE NOT NULL,
  base_salary NUMERIC(12,2) NOT NULL,
  overtime_hours NUMERIC(5,2) DEFAULT 0,
  overtime_pay NUMERIC(10,2) DEFAULT 0,
  bonuses NUMERIC(10,2) DEFAULT 0,
  deductions NUMERIC(10,2) DEFAULT 0,
  tax_amount NUMERIC(10,2) DEFAULT 0,
  net_pay NUMERIC(12,2) GENERATED ALWAYS AS (base_salary + overtime_pay + bonuses - deductions - tax_amount) STORED,
  currency TEXT DEFAULT 'HUF',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'paid', 'cancelled')),
  payment_date DATE,
  payment_method TEXT CHECK (payment_method IN ('bank_transfer', 'cash', 'check')),
  bank_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.payroll_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payroll" ON public.payroll_records
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Accountants can manage payroll" ON public.payroll_records
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'accountant') OR public.has_role(auth.uid(), 'hr_manager'));

CREATE INDEX IF NOT EXISTS idx_payroll_user_period ON public.payroll_records(user_id, pay_period_end DESC);
CREATE INDEX IF NOT EXISTS idx_payroll_status ON public.payroll_records(status) WHERE status IN ('draft', 'approved');

-- =====================================================
-- INVENTORY MODULE: Warehouses
-- =====================================================

CREATE TABLE IF NOT EXISTS public.warehouses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'Hungary',
  manager_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  capacity_units INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.warehouses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view warehouses" ON public.warehouses
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Inventory managers can manage warehouses" ON public.warehouses
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'inventory_manager'));

-- =====================================================
-- INVENTORY MODULE: Products
-- =====================================================

CREATE TABLE IF NOT EXISTS public.inventory_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  unit TEXT DEFAULT 'pcs',
  unit_cost NUMERIC(12,2),
  unit_price NUMERIC(12,2),
  currency TEXT DEFAULT 'HUF',
  min_stock_level INTEGER DEFAULT 0,
  max_stock_level INTEGER,
  reorder_point INTEGER,
  reorder_quantity INTEGER,
  weight_kg NUMERIC(8,3),
  dimensions_cm TEXT,
  barcode TEXT,
  is_active BOOLEAN DEFAULT true,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.inventory_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view products" ON public.inventory_products
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Inventory managers can manage products" ON public.inventory_products
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'inventory_manager'));

CREATE INDEX IF NOT EXISTS idx_inventory_products_sku ON public.inventory_products(sku);
CREATE INDEX IF NOT EXISTS idx_inventory_products_category ON public.inventory_products(category);

-- =====================================================
-- INVENTORY MODULE: Stock Levels
-- =====================================================

CREATE TABLE IF NOT EXISTS public.inventory_stock (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.inventory_products(id) ON DELETE CASCADE,
  warehouse_id UUID NOT NULL REFERENCES public.warehouses(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 0,
  reserved_quantity INTEGER DEFAULT 0,
  available_quantity INTEGER GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
  batch_number TEXT DEFAULT 'DEFAULT',
  expiry_date DATE,
  location_code TEXT,
  last_counted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(product_id, warehouse_id, batch_number)
);

ALTER TABLE public.inventory_stock ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view stock" ON public.inventory_stock
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Warehouse staff can manage stock" ON public.inventory_stock
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'inventory_manager') OR public.has_role(auth.uid(), 'warehouse_staff'));

CREATE INDEX IF NOT EXISTS idx_inventory_stock_product ON public.inventory_stock(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_stock_low ON public.inventory_stock(available_quantity) WHERE available_quantity <= 0;

-- =====================================================
-- INVENTORY MODULE: Stock Movements
-- =====================================================

CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.inventory_products(id) ON DELETE CASCADE,
  warehouse_id UUID NOT NULL REFERENCES public.warehouses(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('in', 'out', 'transfer', 'adjustment', 'return')),
  quantity INTEGER NOT NULL,
  batch_number TEXT DEFAULT 'DEFAULT',
  reference_type TEXT,
  reference_id UUID,
  from_warehouse_id UUID REFERENCES public.warehouses(id),
  to_warehouse_id UUID REFERENCES public.warehouses(id),
  reason TEXT,
  performed_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view movements" ON public.inventory_movements
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Warehouse staff can create movements" ON public.inventory_movements
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'inventory_manager') OR public.has_role(auth.uid(), 'warehouse_staff'));

CREATE INDEX IF NOT EXISTS idx_inventory_movements_product ON public.inventory_movements(product_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_warehouse ON public.inventory_movements(warehouse_id, created_at DESC);

-- =====================================================
-- CRM MODULE: Contacts
-- =====================================================

CREATE TABLE IF NOT EXISTS public.crm_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  mobile TEXT,
  company TEXT,
  job_title TEXT,
  address TEXT,
  city TEXT,
  country TEXT,
  source TEXT CHECK (source IN ('website', 'referral', 'linkedin', 'cold_call', 'event', 'advertisement', 'other')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'blocked')),
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  tags TEXT[],
  notes TEXT,
  last_contacted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.crm_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sales can view contacts" ON public.crm_contacts
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales_manager') OR public.has_role(auth.uid(), 'sales_rep') OR auth.uid() = assigned_to);

CREATE POLICY "Sales can manage contacts" ON public.crm_contacts
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales_manager') OR auth.uid() = assigned_to);

CREATE INDEX IF NOT EXISTS idx_crm_contacts_email ON public.crm_contacts(email);
CREATE INDEX IF NOT EXISTS idx_crm_contacts_company ON public.crm_contacts(company);
CREATE INDEX IF NOT EXISTS idx_crm_contacts_assigned ON public.crm_contacts(assigned_to);

-- =====================================================
-- CRM MODULE: Leads
-- =====================================================

CREATE TABLE IF NOT EXISTS public.crm_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  source TEXT CHECK (source IN ('website', 'referral', 'linkedin', 'cold_call', 'event', 'advertisement', 'inbound', 'other')),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'unqualified', 'converted', 'lost')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  estimated_value NUMERIC(14,2),
  currency TEXT DEFAULT 'HUF',
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  converted_to_deal_id UUID,
  converted_at TIMESTAMPTZ,
  lost_reason TEXT,
  next_follow_up DATE,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.crm_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sales can view leads" ON public.crm_leads
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales_manager') OR public.has_role(auth.uid(), 'sales_rep') OR auth.uid() = assigned_to);

CREATE POLICY "Sales can manage leads" ON public.crm_leads
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales_manager') OR auth.uid() = assigned_to);

CREATE INDEX IF NOT EXISTS idx_crm_leads_status ON public.crm_leads(status) WHERE status NOT IN ('converted', 'lost');
CREATE INDEX IF NOT EXISTS idx_crm_leads_assigned ON public.crm_leads(assigned_to, status);

-- =====================================================
-- CRM MODULE: Deals
-- =====================================================

CREATE TABLE IF NOT EXISTS public.crm_deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.crm_leads(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  stage TEXT DEFAULT 'qualification' CHECK (stage IN ('qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost')),
  value NUMERIC(14,2),
  currency TEXT DEFAULT 'HUF',
  probability INTEGER DEFAULT 50 CHECK (probability BETWEEN 0 AND 100),
  expected_close_date DATE,
  actual_close_date DATE,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  lost_reason TEXT,
  won_reason TEXT,
  competitors TEXT[],
  tags TEXT[],
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.crm_deals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sales can view deals" ON public.crm_deals
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales_manager') OR public.has_role(auth.uid(), 'sales_rep') OR auth.uid() = assigned_to);

CREATE POLICY "Sales can manage deals" ON public.crm_deals
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales_manager') OR auth.uid() = assigned_to);

CREATE INDEX IF NOT EXISTS idx_crm_deals_stage ON public.crm_deals(stage) WHERE stage NOT IN ('closed_won', 'closed_lost');
CREATE INDEX IF NOT EXISTS idx_crm_deals_assigned_stage ON public.crm_deals(assigned_to, stage);

-- =====================================================
-- CRM MODULE: Activities
-- =====================================================

CREATE TABLE IF NOT EXISTS public.crm_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.crm_leads(id) ON DELETE SET NULL,
  deal_id UUID REFERENCES public.crm_deals(id) ON DELETE SET NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('call', 'email', 'meeting', 'note', 'task', 'demo', 'follow_up')),
  subject TEXT NOT NULL,
  description TEXT,
  scheduled_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  duration_minutes INTEGER,
  is_completed BOOLEAN DEFAULT false,
  outcome TEXT,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.crm_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sales can view activities" ON public.crm_activities
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales_manager') OR public.has_role(auth.uid(), 'sales_rep') OR auth.uid() = assigned_to OR auth.uid() = created_by);

CREATE POLICY "Sales can manage activities" ON public.crm_activities
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales_manager') OR auth.uid() = assigned_to OR auth.uid() = created_by);

CREATE INDEX IF NOT EXISTS idx_crm_activities_scheduled ON public.crm_activities(scheduled_at) WHERE NOT is_completed;
CREATE INDEX IF NOT EXISTS idx_crm_activities_deal ON public.crm_activities(deal_id, created_at DESC);

-- =====================================================
-- EMAIL MARKETING MODULE: Campaigns
-- =====================================================

CREATE TABLE IF NOT EXISTS public.email_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  content TEXT NOT NULL,
  content_html TEXT,
  from_name TEXT,
  from_email TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'sending', 'sent', 'paused', 'cancelled')),
  scheduled_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  total_recipients INTEGER DEFAULT 0,
  sent_count INTEGER DEFAULT 0,
  delivered_count INTEGER DEFAULT 0,
  opened_count INTEGER DEFAULT 0,
  clicked_count INTEGER DEFAULT 0,
  bounced_count INTEGER DEFAULT 0,
  unsubscribed_count INTEGER DEFAULT 0,
  open_rate NUMERIC(5,2) GENERATED ALWAYS AS (
    CASE WHEN delivered_count > 0 THEN ROUND((opened_count::NUMERIC / delivered_count) * 100, 2) ELSE 0 END
  ) STORED,
  click_rate NUMERIC(5,2) GENERATED ALWAYS AS (
    CASE WHEN opened_count > 0 THEN ROUND((clicked_count::NUMERIC / opened_count) * 100, 2) ELSE 0 END
  ) STORED,
  tags TEXT[],
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Marketing can view campaigns" ON public.email_campaigns
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'marketing') OR auth.uid() = created_by);

CREATE POLICY "Marketing can manage campaigns" ON public.email_campaigns
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'marketing'));

CREATE INDEX IF NOT EXISTS idx_email_campaigns_status ON public.email_campaigns(status);

-- =====================================================
-- EMAIL MARKETING MODULE: Campaign Subscribers
-- =====================================================

CREATE TABLE IF NOT EXISTS public.email_campaign_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.email_campaigns(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  contact_id UUID REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'opened', 'clicked', 'bounced', 'unsubscribed', 'complained')),
  sent_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  opened_at TIMESTAMPTZ,
  clicked_at TIMESTAMPTZ,
  bounce_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(campaign_id, email)
);

ALTER TABLE public.email_campaign_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Marketing can view subscribers" ON public.email_campaign_subscribers
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'marketing'));

CREATE POLICY "Marketing can manage subscribers" ON public.email_campaign_subscribers
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'marketing'));

CREATE INDEX IF NOT EXISTS idx_email_subscribers_campaign ON public.email_campaign_subscribers(campaign_id);
CREATE INDEX IF NOT EXISTS idx_email_subscribers_status ON public.email_campaign_subscribers(status);

-- =====================================================
-- LOGISTICS MODULE: Shipments
-- =====================================================

CREATE TABLE IF NOT EXISTS public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  shipment_number TEXT UNIQUE NOT NULL,
  order_reference TEXT,
  carrier TEXT,
  tracking_number TEXT,
  tracking_url TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned', 'cancelled')),
  origin_warehouse_id UUID REFERENCES public.warehouses(id) ON DELETE SET NULL,
  destination_address TEXT NOT NULL,
  destination_city TEXT,
  destination_country TEXT DEFAULT 'Hungary',
  destination_postal_code TEXT,
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT,
  recipient_email TEXT,
  weight_kg NUMERIC(8,3),
  dimensions_cm TEXT,
  package_count INTEGER DEFAULT 1,
  shipping_cost NUMERIC(10,2),
  currency TEXT DEFAULT 'HUF',
  insurance_value NUMERIC(12,2),
  special_instructions TEXT,
  estimated_delivery DATE,
  actual_delivery TIMESTAMPTZ,
  proof_of_delivery_url TEXT,
  shipped_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Logistics can view shipments" ON public.shipments
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'logistics') OR public.has_role(auth.uid(), 'warehouse_staff') OR auth.uid() = created_by);

CREATE POLICY "Logistics can manage shipments" ON public.shipments
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'logistics'));

CREATE INDEX IF NOT EXISTS idx_shipments_status ON public.shipments(status) WHERE status NOT IN ('delivered', 'cancelled');
CREATE INDEX IF NOT EXISTS idx_shipments_tracking ON public.shipments(tracking_number);

-- =====================================================
-- TRIGGERS: Auto-update timestamps
-- =====================================================

CREATE TRIGGER update_time_entries_updated_at BEFORE UPDATE ON public.time_entries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_leave_requests_updated_at BEFORE UPDATE ON public.leave_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_leave_balances_updated_at BEFORE UPDATE ON public.leave_balances
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_performance_reviews_updated_at BEFORE UPDATE ON public.performance_reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payroll_records_updated_at BEFORE UPDATE ON public.payroll_records
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_warehouses_updated_at BEFORE UPDATE ON public.warehouses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_inventory_products_updated_at BEFORE UPDATE ON public.inventory_products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_inventory_stock_updated_at BEFORE UPDATE ON public.inventory_stock
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_crm_contacts_updated_at BEFORE UPDATE ON public.crm_contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_crm_leads_updated_at BEFORE UPDATE ON public.crm_leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_crm_deals_updated_at BEFORE UPDATE ON public.crm_deals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_crm_activities_updated_at BEFORE UPDATE ON public.crm_activities
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_email_campaigns_updated_at BEFORE UPDATE ON public.email_campaigns
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_shipments_updated_at BEFORE UPDATE ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- TRIGGER: Update leave balance on approval (CORRECTED: uses days_count)
-- =====================================================

CREATE OR REPLACE FUNCTION public.update_leave_balance_on_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    UPDATE public.leave_balances
    SET 
      used_annual = CASE WHEN NEW.leave_type = 'annual' THEN used_annual + NEW.days_count ELSE used_annual END,
      used_sick = CASE WHEN NEW.leave_type = 'sick' THEN used_sick + NEW.days_count ELSE used_sick END
    WHERE user_id = NEW.user_id 
      AND year = EXTRACT(YEAR FROM NEW.start_date);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_leave_balance
  AFTER UPDATE ON public.leave_requests
  FOR EACH ROW
  WHEN (NEW.status = 'approved' AND OLD.status IS DISTINCT FROM 'approved')
  EXECUTE FUNCTION public.update_leave_balance_on_approval();

-- =====================================================
-- TRIGGER: Update inventory stock on movement
-- =====================================================

CREATE OR REPLACE FUNCTION public.update_inventory_stock_on_movement()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.inventory_stock (product_id, warehouse_id, quantity, batch_number)
  VALUES (NEW.product_id, NEW.warehouse_id, 
    CASE WHEN NEW.movement_type IN ('in', 'return') THEN NEW.quantity ELSE -NEW.quantity END,
    COALESCE(NEW.batch_number, 'DEFAULT'))
  ON CONFLICT (product_id, warehouse_id, batch_number)
  DO UPDATE SET 
    quantity = inventory_stock.quantity + 
      CASE WHEN NEW.movement_type IN ('in', 'return') THEN NEW.quantity ELSE -NEW.quantity END,
    updated_at = now();
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_inventory_stock
  AFTER INSERT ON public.inventory_movements
  FOR EACH ROW
  EXECUTE FUNCTION public.update_inventory_stock_on_movement();