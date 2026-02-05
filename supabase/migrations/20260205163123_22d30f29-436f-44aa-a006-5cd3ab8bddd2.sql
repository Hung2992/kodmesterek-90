-- ========================================
-- Fix: Trial period logic improvements
-- ========================================

-- 1. Fix trial_ends_at calculation on UPDATE (BUG FIX)
-- Now recalculates if effective_from or trial_months changes
CREATE OR REPLACE FUNCTION public.calculate_trial_end()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.trial_months > 0 AND (
    NEW.trial_ends_at IS NULL
    OR NEW.effective_from IS DISTINCT FROM OLD.effective_from
    OR NEW.trial_months IS DISTINCT FROM OLD.trial_months
  ) THEN
    NEW.trial_ends_at := NEW.effective_from + make_interval(months => NEW.trial_months);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- 2. Fix trial check to use month-level comparison (inclusive of trial end month)
-- Also separate pure calculation from side effects for better maintainability
CREATE OR REPLACE FUNCTION public.calculate_revenue_share_fee_only(
  p_contract_id UUID,
  p_month DATE
)
RETURNS TABLE(
  fee NUMERIC,
  in_trial BOOLEAN,
  min_applied BOOLEAN
) AS $$
DECLARE
  v_contract RECORD;
  v_report RECORD;
  v_total_revenue NUMERIC;
  v_calculated_fee NUMERIC;
  v_in_trial BOOLEAN;
  v_min_fee_applied BOOLEAN;
BEGIN
  -- Get contract
  SELECT * INTO v_contract
  FROM public.revenue_share_contracts
  WHERE id = p_contract_id AND status = 'active';
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT 0::NUMERIC, FALSE, FALSE;
    RETURN;
  END IF;
  
  -- Get report
  SELECT * INTO v_report
  FROM public.revenue_reports
  WHERE contract_id = p_contract_id AND report_month = p_month;
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT 0::NUMERIC, FALSE, FALSE;
    RETURN;
  END IF;
  
  -- Calculate total revenue
  v_total_revenue := COALESCE(v_report.platform_revenue, 0)
                   + COALESCE(v_report.stripe_revenue, 0)
                   + COALESCE(v_report.declared_revenue, 0);
  
  -- Check if in trial period (month-level comparison, inclusive)
  -- The trial applies to the entire month if trial ends within that month
  v_in_trial := date_trunc('month', p_month) <= date_trunc('month', v_contract.trial_ends_at);
  
  -- Calculate base fee (percentage of revenue)
  v_calculated_fee := v_total_revenue * (v_contract.revenue_share_percentage / 100.0);
  
  -- Apply minimum fee ONLY after trial period
  IF v_in_trial THEN
    -- During trial: no minimum, 0 revenue = 0 fee
    v_min_fee_applied := NULL; -- NULL = not applicable (trial)
  ELSIF COALESCE(v_contract.min_monthly_fee, 0) > v_calculated_fee THEN
    v_calculated_fee := v_contract.min_monthly_fee;
    v_min_fee_applied := TRUE;
  ELSE
    v_min_fee_applied := FALSE;
  END IF;
  
  RETURN QUERY SELECT v_calculated_fee, v_in_trial, v_min_fee_applied;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 3. Update the main function to use the pure calculation function
CREATE OR REPLACE FUNCTION public.calculate_revenue_share_fee(
  p_contract_id UUID,
  p_month DATE
)
RETURNS NUMERIC AS $$
DECLARE
  v_result RECORD;
  v_total_revenue NUMERIC;
BEGIN
  -- Use the pure calculation function
  SELECT * INTO v_result
  FROM public.calculate_revenue_share_fee_only(p_contract_id, p_month);
  
  -- Get total revenue for update
  SELECT COALESCE(platform_revenue, 0) + COALESCE(stripe_revenue, 0) + COALESCE(declared_revenue, 0)
  INTO v_total_revenue
  FROM public.revenue_reports
  WHERE contract_id = p_contract_id AND report_month = p_month;
  
  -- Update the report with calculated values
  UPDATE public.revenue_reports
  SET 
    total_revenue = v_total_revenue,
    calculated_fee = v_result.fee,
    min_fee_applied = v_result.min_applied,
    updated_at = now()
  WHERE contract_id = p_contract_id AND report_month = p_month;
  
  RETURN v_result.fee;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 4. Optimize recalculate trigger - only fire on revenue-related columns
DROP TRIGGER IF EXISTS recalculate_fee_trigger ON public.revenue_reports;

CREATE OR REPLACE FUNCTION public.trigger_recalculate_fee()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM public.calculate_revenue_share_fee(NEW.contract_id, NEW.report_month);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER recalculate_fee_trigger
AFTER UPDATE OF declared_revenue, platform_revenue, stripe_revenue
ON public.revenue_reports
FOR EACH ROW
EXECUTE FUNCTION public.trigger_recalculate_fee();

-- 5. Fix activation trigger - also handle INSERT with active status
CREATE OR REPLACE FUNCTION public.create_initial_report_on_activation()
RETURNS TRIGGER AS $$
BEGIN
  -- Handle both UPDATE to active and INSERT with active status
  IF (
    (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'active')
    OR (TG_OP = 'INSERT' AND NEW.status = 'active')
  ) THEN
    INSERT INTO public.revenue_reports (
      contract_id,
      user_id,
      report_month,
      platform_revenue,
      stripe_revenue,
      declared_revenue,
      total_revenue,
      calculated_fee,
      status
    )
    VALUES (
      NEW.id,
      NEW.user_id,
      date_trunc('month', CURRENT_DATE)::DATE,
      0, 0, NULL, 0, 0, 'pending'
    )
    ON CONFLICT (contract_id, report_month) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Drop and recreate to add INSERT trigger
DROP TRIGGER IF EXISTS create_initial_report_trigger ON public.revenue_share_contracts;

CREATE TRIGGER create_initial_report_trigger
AFTER INSERT OR UPDATE ON public.revenue_share_contracts
FOR EACH ROW
EXECUTE FUNCTION public.create_initial_report_on_activation();

-- 6. Fix data migration with safer WHERE clause
UPDATE public.revenue_share_contracts
SET trial_ends_at = effective_from + make_interval(months => trial_months)
WHERE trial_ends_at IS NULL 
  AND effective_from IS NOT NULL
  AND trial_months > 0;