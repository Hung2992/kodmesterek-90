-- Grant super_admin role + lifetime (yearly until 2099) enterprise subscription
-- to zozohorvath2002@gmail.com (User ID: 40a94d70-e6d2-4ef4-bab5-aa36d0f35104)

-- 1. Ensure super_admin role
INSERT INTO public.user_roles (user_id, role)
VALUES ('40a94d70-e6d2-4ef4-bab5-aa36d0f35104', 'super_admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- 2. Create lifetime enterprise subscription (yearly billing, expires 2099)
INSERT INTO public.user_subscriptions (
  user_id, 
  plan_id, 
  status, 
  billing_cycle,
  current_period_start,
  current_period_end,
  cancel_at_period_end,
  metadata
)
VALUES (
  '40a94d70-e6d2-4ef4-bab5-aa36d0f35104', 
  'f8880973-6d96-4b8c-841e-6bddda8639d8', -- Enterprise plan
  'active', 
  'yearly',
  now(),
  '2099-12-31'::timestamptz,
  false,
  '{"lifetime": true, "granted_by": "system", "reason": "owner_account", "note": "No payment required - owner account"}'::jsonb
);