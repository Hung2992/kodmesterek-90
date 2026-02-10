
-- Add organization_id to company_audit_events for multi-tenant scoping
ALTER TABLE public.company_audit_events
  ADD COLUMN IF NOT EXISTS organization_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL;

-- Create index for org-scoped queries
CREATE INDEX IF NOT EXISTS idx_company_audit_events_org_id 
  ON public.company_audit_events(organization_id);

-- Add organization_id to company_profiles if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'company_profiles' AND column_name = 'organization_id'
  ) THEN
    ALTER TABLE public.company_profiles 
      ADD COLUMN organization_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL;
    CREATE INDEX idx_company_profiles_org_id ON public.company_profiles(organization_id);
  END IF;
END $$;

-- Drop existing function to allow signature change
DROP FUNCTION IF EXISTS public.log_company_audit_event(uuid, company_audit_event_type, jsonb, jsonb, jsonb);

-- Recreate with organization_id auto-population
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
  _actor_name text;
  _actor_role text;
  _org_id uuid;
  _event_id uuid;
BEGIN
  _actor_id := auth.uid();
  
  SELECT display_name INTO _actor_name
  FROM public.profiles
  WHERE id = _actor_id;
  
  SELECT role::text INTO _actor_role
  FROM public.user_roles
  WHERE user_id = _actor_id
  ORDER BY CASE role::text
    WHEN 'super_admin' THEN 1
    WHEN 'admin' THEN 2
    WHEN 'moderator' THEN 3
    ELSE 4
  END
  LIMIT 1;
  
  SELECT organization_id INTO _org_id
  FROM public.company_profiles
  WHERE id = _company_id;

  INSERT INTO public.company_audit_events (
    company_id, event_type, actor_id, actor_display_name, actor_role,
    old_values, new_values, metadata, ip_address, user_agent, organization_id
  ) VALUES (
    _company_id, _event_type, _actor_id,
    COALESCE(_actor_name, 'Ismeretlen'), _actor_role,
    _old_values, _new_values, _metadata,
    '0.0.0.0'::inet,
    current_setting('request.headers', true)::json->>'user-agent',
    _org_id
  )
  RETURNING id INTO _event_id;
  
  RETURN _event_id;
END;
$$;

-- RLS: Organization members can view their own org's audit events
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'company_audit_events' AND policyname = 'org_members_view_own_audit'
  ) THEN
    CREATE POLICY "org_members_view_own_audit"
      ON public.company_audit_events
      FOR SELECT
      TO authenticated
      USING (
        organization_id IN (
          SELECT om.organization_id FROM public.organization_members om 
          WHERE om.user_id = auth.uid()
        )
        OR public.has_role(auth.uid(), 'super_admin')
        OR public.has_role(auth.uid(), 'admin')
      );
  END IF;
END $$;

-- RLS: Organization members can view their own org's company profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'company_profiles' AND policyname = 'org_members_view_own_companies'
  ) THEN
    CREATE POLICY "org_members_view_own_companies"
      ON public.company_profiles
      FOR SELECT
      TO authenticated
      USING (
        organization_id IN (
          SELECT om.organization_id FROM public.organization_members om 
          WHERE om.user_id = auth.uid()
        )
        OR user_id = auth.uid()
        OR public.has_role(auth.uid(), 'super_admin')
        OR public.has_role(auth.uid(), 'admin')
      );
  END IF;
END $$;
