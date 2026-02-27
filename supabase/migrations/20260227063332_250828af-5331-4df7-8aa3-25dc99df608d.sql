
-- 1. Salary configuration table
CREATE TABLE public.salary_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role TEXT NOT NULL,
  daily_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'HUF',
  is_active BOOLEAN NOT NULL DEFAULT true,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_until DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID
);

ALTER TABLE public.salary_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_configs FORCE ROW LEVEL SECURITY;

CREATE POLICY "Only super_admin can manage salary configs"
  ON public.salary_configs FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

-- 2. Salary payments tracking
CREATE TABLE public.salary_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  salary_config_id UUID REFERENCES public.salary_configs(id),
  payment_date DATE NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'HUF',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','invoiced','paid','failed','cancelled')),
  journal_entry_id UUID,
  invoice_number TEXT,
  invoice_generated_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  payment_method TEXT,
  payment_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, payment_date)
);

ALTER TABLE public.salary_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_payments FORCE ROW LEVEL SECURITY;

CREATE POLICY "Super admin can manage all salary payments"
  ON public.salary_payments FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Users can view own salary payments"
  ON public.salary_payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 3. Monthly salary invoices
CREATE TABLE public.salary_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  invoice_number TEXT NOT NULL UNIQUE,
  month DATE NOT NULL, -- first day of month
  total_amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'HUF',
  working_days INT NOT NULL,
  daily_rate NUMERIC(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','issued','paid','cancelled')),
  issued_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  payment_method TEXT,
  payment_reference TEXT,
  journal_entry_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, month)
);

ALTER TABLE public.salary_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_invoices FORCE ROW LEVEL SECURITY;

CREATE POLICY "Super admin can manage salary invoices"
  ON public.salary_invoices FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Users can view own salary invoices"
  ON public.salary_invoices FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. Function: process daily salary for all eligible users
CREATE OR REPLACE FUNCTION public.process_daily_salaries()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_config RECORD;
  v_user RECORD;
  v_count INT := 0;
  v_today DATE := CURRENT_DATE;
BEGIN
  -- For each active salary config
  FOR v_config IN
    SELECT * FROM salary_configs
    WHERE is_active = true
      AND effective_from <= v_today
      AND (effective_until IS NULL OR effective_until >= v_today)
  LOOP
    -- Find users with matching role
    FOR v_user IN
      SELECT ur.user_id
      FROM user_roles ur
      WHERE ur.role::text = v_config.role
    LOOP
      -- Insert daily payment (skip if already exists)
      INSERT INTO salary_payments (user_id, salary_config_id, payment_date, amount, currency, status)
      VALUES (v_user.user_id, v_config.id, v_today, v_config.daily_amount, v_config.currency, 'pending')
      ON CONFLICT (user_id, payment_date) DO NOTHING;

      IF FOUND THEN
        v_count := v_count + 1;
      END IF;
    END LOOP;
  END LOOP;

  RETURN jsonb_build_object(
    'processed_date', v_today,
    'payments_created', v_count
  );
END;
$$;

-- 5. Function: generate monthly invoice
CREATE OR REPLACE FUNCTION public.generate_salary_invoice(p_user_id UUID, p_month DATE)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invoice_id UUID;
  v_total NUMERIC(12,2);
  v_days INT;
  v_daily_rate NUMERIC(12,2);
  v_month_start DATE;
  v_invoice_num TEXT;
BEGIN
  v_month_start := date_trunc('month', p_month)::date;

  -- Calculate totals from daily payments
  SELECT COUNT(*), COALESCE(SUM(amount), 0), COALESCE(MAX(amount), 0)
  INTO v_days, v_total, v_daily_rate
  FROM salary_payments
  WHERE user_id = p_user_id
    AND payment_date >= v_month_start
    AND payment_date < (v_month_start + interval '1 month')::date
    AND status != 'cancelled';

  IF v_days = 0 THEN
    RAISE EXCEPTION 'No salary payments found for this month';
  END IF;

  -- Generate invoice number: SAL-YYYYMM-XXXX
  v_invoice_num := 'SAL-' || to_char(v_month_start, 'YYYYMM') || '-' || 
    lpad((SELECT COUNT(*) + 1 FROM salary_invoices WHERE month = v_month_start)::text, 4, '0');

  INSERT INTO salary_invoices (user_id, invoice_number, month, total_amount, currency, working_days, daily_rate, status, issued_at)
  VALUES (p_user_id, v_invoice_num, v_month_start, v_total, 'HUF', v_days, v_daily_rate, 'issued', now())
  RETURNING id INTO v_invoice_id;

  -- Mark daily payments as invoiced
  UPDATE salary_payments
  SET status = 'invoiced', invoice_number = v_invoice_num, invoice_generated_at = now(), updated_at = now()
  WHERE user_id = p_user_id
    AND payment_date >= v_month_start
    AND payment_date < (v_month_start + interval '1 month')::date
    AND status = 'pending';

  RETURN v_invoice_id;
END;
$$;

-- Restrict function access
REVOKE ALL ON FUNCTION public.process_daily_salaries() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_daily_salaries() TO service_role;

REVOKE ALL ON FUNCTION public.generate_salary_invoice(UUID, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_salary_invoice(UUID, DATE) TO authenticated;

-- 6. Seed: Super Admin = 40,000 HUF/day
INSERT INTO public.salary_configs (role, daily_amount, currency, is_active, effective_from)
VALUES ('super_admin', 40000, 'HUF', true, '2026-01-01');

-- Indexes
CREATE INDEX idx_salary_payments_user_date ON public.salary_payments (user_id, payment_date);
CREATE INDEX idx_salary_payments_status ON public.salary_payments (status);
CREATE INDEX idx_salary_invoices_user_month ON public.salary_invoices (user_id, month);
