-- =====================================================
-- PRÓBAIDŐ ÉS 0-BEVÉTEL LOGIKA JAVÍTÁS
-- 5 hónapos trial period, utána minimum díj
-- =====================================================

-- 1. Trial mezők hozzáadása a szerződésekhez
ALTER TABLE public.revenue_share_contracts
  ADD COLUMN IF NOT EXISTS trial_months INTEGER NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ;

-- 2. Trial vége számítása trigger
CREATE OR REPLACE FUNCTION public.calculate_trial_end()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Trial vége = effective_from + trial_months hónap
  IF NEW.trial_ends_at IS NULL AND NEW.trial_months > 0 THEN
    NEW.trial_ends_at := NEW.effective_from + (NEW.trial_months || ' months')::INTERVAL;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS calculate_trial_end_trigger ON public.revenue_share_contracts;
CREATE TRIGGER calculate_trial_end_trigger
  BEFORE INSERT OR UPDATE ON public.revenue_share_contracts
  FOR EACH ROW
  EXECUTE FUNCTION public.calculate_trial_end();

-- 3. Frissített díjszámítás: próbaidő alatt nincs minimum!
CREATE OR REPLACE FUNCTION public.calculate_revenue_share_fee(
  p_contract_id UUID,
  p_month DATE
)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_contract RECORD;
  v_report RECORD;
  v_calculated_fee NUMERIC;
  v_in_trial BOOLEAN;
BEGIN
  -- Get contract details
  SELECT * INTO v_contract
  FROM public.revenue_share_contracts
  WHERE id = p_contract_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found';
  END IF;
  
  -- Get report
  SELECT * INTO v_report
  FROM public.revenue_reports
  WHERE contract_id = p_contract_id AND report_month = p_month;
  
  IF NOT FOUND THEN
    RETURN 0;
  END IF;
  
  -- Check if still in trial period
  v_in_trial := v_contract.trial_ends_at IS NOT NULL 
                AND p_month < v_contract.trial_ends_at::DATE;
  
  -- Calculate percentage fee (10% of total revenue)
  v_calculated_fee := v_report.total_revenue * (v_contract.revenue_share_percentage / 100);
  
  -- Apply minimum ONLY if NOT in trial period
  IF NOT v_in_trial AND v_contract.min_monthly_fee IS NOT NULL AND v_calculated_fee < v_contract.min_monthly_fee THEN
    v_calculated_fee := v_contract.min_monthly_fee;
    
    UPDATE public.revenue_reports
    SET 
      calculated_fee = v_calculated_fee,
      min_fee_applied = true,
      updated_at = now()
    WHERE id = v_report.id;
  ELSE
    UPDATE public.revenue_reports
    SET 
      calculated_fee = v_calculated_fee,
      min_fee_applied = false,
      updated_at = now()
    WHERE id = v_report.id;
  END IF;
  
  RETURN v_calculated_fee;
END;
$$;

-- 4. Trigger: bevétel bevallás után automatikusan újraszámol
CREATE OR REPLACE FUNCTION public.recalculate_fee_on_revenue_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Ha változott a bevétel, újraszámoljuk a díjat
  IF OLD.declared_revenue IS DISTINCT FROM NEW.declared_revenue
     OR OLD.platform_revenue IS DISTINCT FROM NEW.platform_revenue
     OR OLD.stripe_revenue IS DISTINCT FROM NEW.stripe_revenue THEN
    PERFORM public.calculate_revenue_share_fee(NEW.contract_id, NEW.report_month);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS recalculate_fee_trigger ON public.revenue_reports;
CREATE TRIGGER recalculate_fee_trigger
  AFTER UPDATE ON public.revenue_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.recalculate_fee_on_revenue_change();

-- 5. Szerződés aktiválásakor havi riport létrehozása
CREATE OR REPLACE FUNCTION public.create_initial_report_on_activation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Ha státusz active-ra változik, létrehozzuk az aktuális hónap riportját
  IF OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'active' THEN
    INSERT INTO public.revenue_reports (
      contract_id,
      user_id,
      report_month,
      status
    )
    VALUES (
      NEW.id,
      NEW.user_id,
      date_trunc('month', CURRENT_DATE)::DATE,
      'pending'
    )
    ON CONFLICT (contract_id, report_month) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS create_initial_report_trigger ON public.revenue_share_contracts;
CREATE TRIGGER create_initial_report_trigger
  AFTER UPDATE ON public.revenue_share_contracts
  FOR EACH ROW
  EXECUTE FUNCTION public.create_initial_report_on_activation();

-- 6. Meglévő szerződések frissítése trial_ends_at-tal
UPDATE public.revenue_share_contracts
SET trial_ends_at = effective_from + (trial_months || ' months')::INTERVAL
WHERE trial_ends_at IS NULL AND trial_months > 0;