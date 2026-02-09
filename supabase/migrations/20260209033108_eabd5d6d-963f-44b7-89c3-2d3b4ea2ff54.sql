-- =============================================
-- 1. COMPANY AUDIT EVENTS TABLE
-- =============================================

-- Create enum for company audit event types
CREATE TYPE company_audit_event_type AS ENUM (
  'verification_granted',
  'verification_revoked',
  'profile_updated',
  'document_uploaded',
  'document_verified',
  'document_rejected',
  'bank_account_added',
  'bank_account_verified',
  'onboarding_started',
  'onboarding_completed'
);

-- Create company audit events table
CREATE TABLE public.company_audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.company_profiles(id) ON DELETE CASCADE,
  event_type company_audit_event_type NOT NULL,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_display_name text,
  actor_role text,
  old_values jsonb,
  new_values jsonb,
  metadata jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX idx_company_audit_events_company_id ON public.company_audit_events(company_id);
CREATE INDEX idx_company_audit_events_event_type ON public.company_audit_events(event_type);
CREATE INDEX idx_company_audit_events_created_at ON public.company_audit_events(created_at DESC);

-- Enable RLS
ALTER TABLE public.company_audit_events ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 2. SUPER ADMIN ACCESS POLICIES FOR COMPANY DATA
-- =============================================

-- Super admin can view all company profiles
CREATE POLICY "Super admins can view all company profiles"
ON public.company_profiles
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'super_admin'::app_role)
);

-- Super admin can update all company profiles
CREATE POLICY "Super admins can update all company profiles"
ON public.company_profiles
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'super_admin'::app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'super_admin'::app_role)
);

-- Super admin can view all bank accounts
CREATE POLICY "Super admins can view all bank accounts"
ON public.company_bank_accounts
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'super_admin'::app_role)
);

-- Super admin can view all company documents
CREATE POLICY "Super admins can view all company documents"
ON public.company_documents
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'super_admin'::app_role)
);

-- Super admin can update company documents (for verification)
CREATE POLICY "Super admins can update company documents"
ON public.company_documents
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'super_admin'::app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'super_admin'::app_role)
);

-- =============================================
-- 3. AUDIT EVENTS RLS POLICIES
-- =============================================

-- Company owners can view their own company's audit events
CREATE POLICY "Users can view own company audit events"
ON public.company_audit_events
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.company_profiles
    WHERE company_profiles.id = company_audit_events.company_id
    AND company_profiles.user_id = auth.uid()
  )
);

-- Super admins can view all audit events
CREATE POLICY "Super admins can view all audit events"
ON public.company_audit_events
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'super_admin'::app_role)
);

-- Only service role and super admin can insert audit events (via RPC)
-- No direct INSERT for regular users
CREATE POLICY "Service role can insert audit events"
ON public.company_audit_events
FOR INSERT
TO service_role
WITH CHECK (true);

-- Audit events are immutable - no updates or deletes
CREATE POLICY "Audit events are immutable"
ON public.company_audit_events
FOR UPDATE
USING (false);

CREATE POLICY "Audit events cannot be deleted"
ON public.company_audit_events
FOR DELETE
USING (false);

-- =============================================
-- 4. HELPER FUNCTION TO LOG COMPANY AUDIT EVENTS
-- =============================================

CREATE OR REPLACE FUNCTION public.log_company_audit_event(
  _company_id uuid,
  _event_type company_audit_event_type,
  _old_values jsonb DEFAULT NULL,
  _new_values jsonb DEFAULT NULL,
  _metadata jsonb DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _actor_id uuid;
  _actor_display_name text;
  _actor_role text;
  _event_id uuid;
BEGIN
  -- Get current user info
  _actor_id := auth.uid();
  
  -- Get actor display name from user_profiles
  SELECT COALESCE(display_name, first_name || ' ' || last_name, email)
  INTO _actor_display_name
  FROM public.user_profiles
  WHERE id = _actor_id;
  
  -- Get actor's highest role
  SELECT role::text
  INTO _actor_role
  FROM public.user_roles
  WHERE user_id = _actor_id
  ORDER BY 
    CASE role
      WHEN 'super_admin' THEN 1
      WHEN 'admin' THEN 2
      WHEN 'moderator' THEN 3
      ELSE 4
    END
  LIMIT 1;
  
  -- Insert audit event
  INSERT INTO public.company_audit_events (
    company_id,
    event_type,
    actor_id,
    actor_display_name,
    actor_role,
    old_values,
    new_values,
    metadata
  ) VALUES (
    _company_id,
    _event_type,
    _actor_id,
    _actor_display_name,
    _actor_role,
    _old_values,
    _new_values,
    _metadata
  )
  RETURNING id INTO _event_id;
  
  RETURN _event_id;
END;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.log_company_audit_event TO authenticated;