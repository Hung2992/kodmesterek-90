
-- Fix overly permissive heartbeat RLS
DROP POLICY IF EXISTS "Service role manages heartbeat" ON public.payroll_scheduler_heartbeat;
CREATE POLICY "Admins manage heartbeat" ON public.payroll_scheduler_heartbeat FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','super_admin'))
);

-- Fix search_path on functions missing it
CREATE OR REPLACE FUNCTION public.prevent_period_balance_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'Period balance records are immutable';
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_approval_workflow()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_pending_approvals integer;
BEGIN
  IF NEW.status = 'approved' AND OLD.status = 'calculated' THEN
    SELECT COUNT(*) INTO v_pending_approvals
    FROM payroll_approvals
    WHERE payment_id = NEW.id
      AND status = 'approved';
    IF v_pending_approvals < 1 THEN
      RAISE EXCEPTION 'Payment requires at least HR approval before status change to approved';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
