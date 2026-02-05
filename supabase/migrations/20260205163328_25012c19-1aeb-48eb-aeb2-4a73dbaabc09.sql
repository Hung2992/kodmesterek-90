-- ========================================
-- Fix: Additional edge cases and missing trigger
-- ========================================

-- 1. Ensure trigger exists for calculate_trial_end (if not already)
DROP TRIGGER IF EXISTS calculate_trial_end_trigger ON public.revenue_share_contracts;

CREATE TRIGGER calculate_trial_end_trigger
BEFORE INSERT OR UPDATE ON public.revenue_share_contracts
FOR EACH ROW
EXECUTE FUNCTION public.calculate_trial_end();

-- 2. Fix edge case: trial_ends_at IS NULL handling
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
  -- Explicit NULL handling: if trial_ends_at is NULL, not in trial
  v_in_trial := v_contract.trial_ends_at IS NOT NULL
                AND date_trunc('month', p_month) <= date_trunc('month', v_contract.trial_ends_at);
  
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

-- 3. Add protection for missing report in main function
CREATE OR REPLACE FUNCTION public.calculate_revenue_share_fee(
  p_contract_id UUID,
  p_month DATE
)
RETURNS NUMERIC AS $$
DECLARE
  v_result RECORD;
  v_total_revenue NUMERIC;
  v_report_exists BOOLEAN;
BEGIN
  -- Check if report exists first
  SELECT EXISTS(
    SELECT 1 FROM public.revenue_reports 
    WHERE contract_id = p_contract_id AND report_month = p_month
  ) INTO v_report_exists;
  
  IF NOT v_report_exists THEN
    RETURN 0;
  END IF;
  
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

-- 4. Add performance index (if not exists)
CREATE UNIQUE INDEX IF NOT EXISTS revenue_reports_contract_month_idx
ON public.revenue_reports (contract_id, report_month);