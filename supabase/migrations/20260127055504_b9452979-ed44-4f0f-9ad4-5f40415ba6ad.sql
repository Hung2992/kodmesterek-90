-- =============================================
-- Security Hardening Migration (Final)
-- =============================================

-- 1. Fix qsanctum_signature_emails policies
-- Drop existing policies first
DROP POLICY IF EXISTS "Service role full access" ON public.qsanctum_signature_emails;
DROP POLICY IF EXISTS "Admins can view signature emails" ON public.qsanctum_signature_emails;
DROP POLICY IF EXISTS "Authenticated users can insert signature emails" ON public.qsanctum_signature_emails;

-- Service role gets full access (for edge functions)
CREATE POLICY "Service role full access"
ON public.qsanctum_signature_emails
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Admins can view for audit purposes only
CREATE POLICY "Admins can view signature emails"
ON public.qsanctum_signature_emails
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 2. Fix display_name constraint to prevent whitespace-only strings
ALTER TABLE public.user_profiles
DROP CONSTRAINT IF EXISTS user_profiles_display_name_length;

ALTER TABLE public.user_profiles
DROP CONSTRAINT IF EXISTS user_profiles_display_name_valid;

ALTER TABLE public.user_profiles
ADD CONSTRAINT user_profiles_display_name_valid
CHECK (
  display_name IS NULL
  OR (char_length(trim(display_name)) BETWEEN 1 AND 50)
);

-- 3. Secure has_role function - only authenticated users can call
REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;

-- 4. Secure get_user_roles function - only authenticated users can call
REVOKE ALL ON FUNCTION public.get_user_roles(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_user_roles(uuid) TO authenticated;