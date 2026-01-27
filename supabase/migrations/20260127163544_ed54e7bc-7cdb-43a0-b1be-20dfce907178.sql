-- Assign super_admin role to user
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'super_admin'::app_role
FROM auth.users
WHERE email = 'zozohorvath2002@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;