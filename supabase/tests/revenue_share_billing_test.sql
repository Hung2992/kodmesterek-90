-- ========================================
-- pgTAP Test Suite: Revenue Share Billing Logic
-- ========================================
-- 
-- Test Matrix:
-- ┌────────────────────────────────────────────────────────────────────────┐
-- │ Scenario                          │ Expected Behavior                  │
-- ├────────────────────────────────────────────────────────────────────────┤
-- │ Trial start month (2026-01)       │ fee = 10% of revenue, no min      │
-- │ Trial mid month (2026-03)         │ fee = 10% of revenue, no min      │
-- │ Trial end month (2026-05)         │ fee = 10% of revenue, no min      │
-- │ Post-trial first month (2026-06)  │ fee = MAX(10%, min_fee)           │
-- │ Trial with 0 revenue              │ fee = 0 (no min applied)          │
-- │ Post-trial with 0 revenue         │ fee = min_fee                     │
-- │ NULL trial_ends_at                │ not in trial → min applies        │
-- │ Missing report                    │ returns 0, no side effects        │
-- │ Contract not active               │ returns 0                         │
-- └────────────────────────────────────────────────────────────────────────┘

BEGIN;

-- Load pgTAP
SELECT plan(15);

-- ========================================
-- Setup: Create test data
-- ========================================

-- Create test user (mock)
INSERT INTO auth.users (id, email)
VALUES ('00000000-0000-0000-0000-000000000001', 'test@example.com')
ON CONFLICT (id) DO NOTHING;

-- Create test subscription tier
INSERT INTO public.subscription_tiers (id, name, slug, revenue_share_percentage, min_monthly_fee, trial_months)
VALUES (
  '00000000-0000-0000-0000-000000000010',
  'Test Tier',
  'test-tier',
  10.00,
  5000,
  5
) ON CONFLICT (id) DO NOTHING;

-- Create test contract (effective: 2026-01-15, trial: 5 months → ends 2026-05-31)
INSERT INTO public.revenue_share_contracts (
  id, user_id, tier_id, status, 
  effective_from, trial_months, trial_ends_at,
  revenue_share_percentage, min_monthly_fee
)
VALUES (
  '00000000-0000-0000-0000-000000000100',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000010',
  'active',
  '2026-01-15',
  5,
  '2026-05-31',
  10.00,
  5000
) ON CONFLICT (id) DO UPDATE SET
  status = 'active',
  effective_from = '2026-01-15',
  trial_months = 5,
  trial_ends_at = '2026-05-31';

-- ========================================
-- Test 1: Trial start month - 10% of revenue, no minimum
-- ========================================
INSERT INTO public.revenue_reports (contract_id, report_month, platform_revenue, stripe_revenue, declared_revenue)
VALUES ('00000000-0000-0000-0000-000000000100', '2026-01-01', 10000, 0, 0)
ON CONFLICT (contract_id, report_month) DO UPDATE SET platform_revenue = 10000, stripe_revenue = 0, declared_revenue = 0;

SELECT is(
  (SELECT fee FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-01-01')),
  1000.00::NUMERIC,
  'Trial start month: fee should be 10% of 10000 = 1000'
);

SELECT is(
  (SELECT in_trial FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-01-01')),
  TRUE,
  'Trial start month: should be in trial'
);

SELECT is(
  (SELECT min_applied FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-01-01')),
  NULL,
  'Trial start month: min_applied should be NULL (not applicable)'
);

-- ========================================
-- Test 2: Trial mid month - same behavior
-- ========================================
INSERT INTO public.revenue_reports (contract_id, report_month, platform_revenue, stripe_revenue, declared_revenue)
VALUES ('00000000-0000-0000-0000-000000000100', '2026-03-01', 3000, 0, 0)
ON CONFLICT (contract_id, report_month) DO UPDATE SET platform_revenue = 3000, stripe_revenue = 0, declared_revenue = 0;

SELECT is(
  (SELECT fee FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-03-01')),
  300.00::NUMERIC,
  'Trial mid month: fee should be 10% of 3000 = 300 (below min, but trial)'
);

-- ========================================
-- Test 3: Trial end month (2026-05) - still in trial
-- ========================================
INSERT INTO public.revenue_reports (contract_id, report_month, platform_revenue, stripe_revenue, declared_revenue)
VALUES ('00000000-0000-0000-0000-000000000100', '2026-05-01', 2000, 0, 0)
ON CONFLICT (contract_id, report_month) DO UPDATE SET platform_revenue = 2000, stripe_revenue = 0, declared_revenue = 0;

SELECT is(
  (SELECT in_trial FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-05-01')),
  TRUE,
  'Trial end month (2026-05): should still be in trial'
);

SELECT is(
  (SELECT fee FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-05-01')),
  200.00::NUMERIC,
  'Trial end month: fee should be 10% of 2000 = 200 (no min applied)'
);

-- ========================================
-- Test 4: Post-trial first month (2026-06) - minimum applies
-- ========================================
INSERT INTO public.revenue_reports (contract_id, report_month, platform_revenue, stripe_revenue, declared_revenue)
VALUES ('00000000-0000-0000-0000-000000000100', '2026-06-01', 2000, 0, 0)
ON CONFLICT (contract_id, report_month) DO UPDATE SET platform_revenue = 2000, stripe_revenue = 0, declared_revenue = 0;

SELECT is(
  (SELECT in_trial FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-06-01')),
  FALSE,
  'Post-trial month (2026-06): should NOT be in trial'
);

SELECT is(
  (SELECT fee FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-06-01')),
  5000.00::NUMERIC,
  'Post-trial month: fee should be min_fee 5000 (10% of 2000 = 200 < 5000)'
);

SELECT is(
  (SELECT min_applied FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-06-01')),
  TRUE,
  'Post-trial month: min_applied should be TRUE'
);

-- ========================================
-- Test 5: Trial with 0 revenue - fee should be 0
-- ========================================
INSERT INTO public.revenue_reports (contract_id, report_month, platform_revenue, stripe_revenue, declared_revenue)
VALUES ('00000000-0000-0000-0000-000000000100', '2026-02-01', 0, 0, 0)
ON CONFLICT (contract_id, report_month) DO UPDATE SET platform_revenue = 0, stripe_revenue = 0, declared_revenue = 0;

SELECT is(
  (SELECT fee FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-02-01')),
  0.00::NUMERIC,
  'Trial with 0 revenue: fee should be 0 (not min_fee)'
);

-- ========================================
-- Test 6: Post-trial with 0 revenue - minimum applies
-- ========================================
INSERT INTO public.revenue_reports (contract_id, report_month, platform_revenue, stripe_revenue, declared_revenue)
VALUES ('00000000-0000-0000-0000-000000000100', '2026-07-01', 0, 0, 0)
ON CONFLICT (contract_id, report_month) DO UPDATE SET platform_revenue = 0, stripe_revenue = 0, declared_revenue = 0;

SELECT is(
  (SELECT fee FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-07-01')),
  5000.00::NUMERIC,
  'Post-trial with 0 revenue: fee should be min_fee 5000'
);

-- ========================================
-- Test 7: Missing report - should return 0
-- ========================================
SELECT is(
  (SELECT fee FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2099-01-01')),
  0.00::NUMERIC,
  'Missing report: fee should be 0'
);

-- ========================================
-- Test 8: Main function with missing report - returns 0
-- ========================================
SELECT is(
  public.calculate_revenue_share_fee('00000000-0000-0000-0000-000000000100', '2099-01-01'),
  0.00::NUMERIC,
  'Main function with missing report: should return 0'
);

-- ========================================
-- Test 9: High revenue post-trial - percentage wins over min
-- ========================================
INSERT INTO public.revenue_reports (contract_id, report_month, platform_revenue, stripe_revenue, declared_revenue)
VALUES ('00000000-0000-0000-0000-000000000100', '2026-08-01', 100000, 0, 0)
ON CONFLICT (contract_id, report_month) DO UPDATE SET platform_revenue = 100000, stripe_revenue = 0, declared_revenue = 0;

SELECT is(
  (SELECT fee FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-08-01')),
  10000.00::NUMERIC,
  'High revenue post-trial: fee should be 10% = 10000 (> min 5000)'
);

SELECT is(
  (SELECT min_applied FROM public.calculate_revenue_share_fee_only('00000000-0000-0000-0000-000000000100', '2026-08-01')),
  FALSE,
  'High revenue post-trial: min_applied should be FALSE'
);

-- ========================================
-- Cleanup
-- ========================================
SELECT * FROM finish();

ROLLBACK;
