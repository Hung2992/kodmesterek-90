-- ============================================================================
-- QSanctum Security Go/No-Go Automated Validator
-- ============================================================================
-- Purpose: Automatically evaluate QA test results and determine staging readiness
-- Run this AFTER executing qsanctum-security-qa.sql
-- ============================================================================

DO $$
DECLARE
  -- Test results tracking
  rate_limit_pass boolean := false;
  audit_insert_pass boolean := false;
  audit_update_pass boolean := false;
  audit_delete_pass boolean := false;
  pii_hashing_pass boolean := false;
  no_pii_leak_pass boolean := false;
  functions_exist_pass boolean := false;
  
  -- Counters
  total_tests integer := 0;
  passed_tests integer := 0;
  
  -- Final status
  go_status text;
  readiness_percentage numeric;
BEGIN
  RAISE NOTICE '╔════════════════════════════════════════════════════════════╗';
  RAISE NOTICE '║   QSanctum Security Go/No-Go Automated Validation         ║';
  RAISE NOTICE '╚════════════════════════════════════════════════════════════╝';
  RAISE NOTICE '';
  
  -- ============================================================================
  -- TEST 1: Rate Limiting Enforcement
  -- ============================================================================
  total_tests := total_tests + 1;
  
  -- Check if rate limit audit logs exist (indicates enforcement is working)
  IF EXISTS (
    SELECT 1 FROM public.audit_logs
    WHERE action = 'qsanctum_rate_limit_exceeded'
      AND created_at > NOW() - INTERVAL '1 hour'
  ) THEN
    rate_limit_pass := true;
    passed_tests := passed_tests + 1;
    RAISE NOTICE '✅ TEST 1: Rate Limiting Enforcement - PASS';
  ELSE
    RAISE NOTICE '❌ TEST 1: Rate Limiting Enforcement - FAIL';
    RAISE NOTICE '   → No rate limit violations logged in past hour';
    RAISE NOTICE '   → Run qsanctum-security-qa.sql TEST 1 first';
  END IF;
  
  -- ============================================================================
  -- TEST 2: Audit Logging - INSERT Operations
  -- ============================================================================
  total_tests := total_tests + 1;
  
  IF EXISTS (
    SELECT 1 FROM public.audit_logs
    WHERE action = 'qsanctum_signature_insert'
      AND created_at > NOW() - INTERVAL '1 hour'
  ) THEN
    audit_insert_pass := true;
    passed_tests := passed_tests + 1;
    RAISE NOTICE '✅ TEST 2: Audit Logging (INSERT) - PASS';
  ELSE
    RAISE NOTICE '❌ TEST 2: Audit Logging (INSERT) - FAIL';
    RAISE NOTICE '   → No INSERT audit logs found in past hour';
  END IF;
  
  -- ============================================================================
  -- TEST 3: Audit Logging - UPDATE Operations
  -- ============================================================================
  total_tests := total_tests + 1;
  
  IF EXISTS (
    SELECT 1 FROM public.audit_logs
    WHERE action = 'qsanctum_signature_update'
      AND created_at > NOW() - INTERVAL '1 hour'
  ) THEN
    audit_update_pass := true;
    passed_tests := passed_tests + 1;
    RAISE NOTICE '✅ TEST 3: Audit Logging (UPDATE) - PASS';
  ELSE
    RAISE NOTICE '❌ TEST 3: Audit Logging (UPDATE) - FAIL';
    RAISE NOTICE '   → No UPDATE audit logs found in past hour';
  END IF;
  
  -- ============================================================================
  -- TEST 4: Audit Logging - DELETE Operations
  -- ============================================================================
  total_tests := total_tests + 1;
  
  IF EXISTS (
    SELECT 1 FROM public.audit_logs
    WHERE action IN ('qsanctum_signature_delete', 'qsanctum_email_delete')
      AND created_at > NOW() - INTERVAL '1 hour'
  ) THEN
    audit_delete_pass := true;
    passed_tests := passed_tests + 1;
    RAISE NOTICE '✅ TEST 4: Audit Logging (DELETE) - PASS';
  ELSE
    RAISE NOTICE '❌ TEST 4: Audit Logging (DELETE) - FAIL';
    RAISE NOTICE '   → No DELETE audit logs found in past hour';
  END IF;
  
  -- ============================================================================
  -- TEST 5: PII Hashing in Audit Logs
  -- ============================================================================
  total_tests := total_tests + 1;
  
  IF EXISTS (
    SELECT 1 FROM public.audit_logs
    WHERE action = 'qsanctum_email_insert'
      AND new_values->>'email' LIKE 'sha256:%'
      AND created_at > NOW() - INTERVAL '1 hour'
  ) THEN
    pii_hashing_pass := true;
    passed_tests := passed_tests + 1;
    RAISE NOTICE '✅ TEST 5: PII Hashing (Email) - PASS';
  ELSE
    RAISE NOTICE '❌ TEST 5: PII Hashing (Email) - FAIL';
    RAISE NOTICE '   → Email PII not properly hashed in audit logs';
  END IF;
  
  -- ============================================================================
  -- TEST 6: No PII Leakage in Audit Logs
  -- ============================================================================
  total_tests := total_tests + 1;
  
  IF NOT EXISTS (
    SELECT 1 FROM public.audit_logs
    WHERE action LIKE 'qsanctum%'
      AND (
        (new_values::text LIKE '%@%' AND new_values::text NOT LIKE '%sha256:%')
        OR (old_values::text LIKE '%@%' AND old_values::text NOT LIKE '%sha256:%')
      )
      AND created_at > NOW() - INTERVAL '24 hours'
  ) THEN
    no_pii_leak_pass := true;
    passed_tests := passed_tests + 1;
    RAISE NOTICE '✅ TEST 6: No PII Leakage - PASS';
  ELSE
    RAISE NOTICE '❌ TEST 6: No PII Leakage - FAIL';
    RAISE NOTICE '   → Raw email addresses detected in audit logs';
  END IF;
  
  -- ============================================================================
  -- TEST 7: Required Functions Exist
  -- ============================================================================
  total_tests := total_tests + 1;
  
  IF EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'check_signature_rate_limit'
  ) AND EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'record_signature_attempt'
  ) AND EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'audit_qsanctum_signature'
  ) AND EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'audit_qsanctum_email'
  ) THEN
    functions_exist_pass := true;
    passed_tests := passed_tests + 1;
    RAISE NOTICE '✅ TEST 7: Required Functions Exist - PASS';
  ELSE
    RAISE NOTICE '❌ TEST 7: Required Functions Exist - FAIL';
    RAISE NOTICE '   → Some security functions are missing';
  END IF;
  
  -- ============================================================================
  -- CALCULATE READINESS
  -- ============================================================================
  readiness_percentage := (passed_tests::numeric / total_tests::numeric) * 100;
  
  RAISE NOTICE '';
  RAISE NOTICE '╔════════════════════════════════════════════════════════════╗';
  RAISE NOTICE '║                    VALIDATION SUMMARY                      ║';
  RAISE NOTICE '╚════════════════════════════════════════════════════════════╝';
  RAISE NOTICE '';
  RAISE NOTICE 'Tests Passed: % / %', passed_tests, total_tests;
  RAISE NOTICE 'Readiness: %% ', ROUND(readiness_percentage, 1);
  RAISE NOTICE '';
  
  -- Determine Go/No-Go status
  IF passed_tests = total_tests THEN
    go_status := '🟢 GO FOR STAGING';
    RAISE NOTICE '╔════════════════════════════════════════════════════════════╗';
    RAISE NOTICE '║              🟢 GO FOR STAGING DEPLOYMENT                  ║';
    RAISE NOTICE '╚════════════════════════════════════════════════════════════╝';
    RAISE NOTICE '';
    RAISE NOTICE 'All critical security controls are in place:';
    RAISE NOTICE '  ✅ Rate limiting active';
    RAISE NOTICE '  ✅ Audit logging functional';
    RAISE NOTICE '  ✅ PII protection verified';
    RAISE NOTICE '  ✅ Security functions deployed';
    RAISE NOTICE '';
    RAISE NOTICE 'Next Steps:';
    RAISE NOTICE '  1. Run manual RLS policy tests (non-admin user)';
    RAISE NOTICE '  2. Verify admin user can DELETE/UPDATE';
    RAISE NOTICE '  3. Proceed to Phase 1 Step 2: Security Definer View';
    
  ELSIF readiness_percentage >= 85 THEN
    go_status := '🟡 CONDITIONAL GO (Minor Issues)';
    RAISE NOTICE '╔════════════════════════════════════════════════════════════╗';
    RAISE NOTICE '║          🟡 CONDITIONAL GO - MINOR ISSUES FOUND            ║';
    RAISE NOTICE '╚════════════════════════════════════════════════════════════╝';
    RAISE NOTICE '';
    RAISE NOTICE 'Most controls are working, but some tests failed.';
    RAISE NOTICE 'Review failed tests above and address before production.';
    RAISE NOTICE '';
    RAISE NOTICE 'Deployment allowed to staging, but NOT to production.';
    
  ELSE
    go_status := '🔴 NO-GO FOR DEPLOYMENT';
    RAISE NOTICE '╔════════════════════════════════════════════════════════════╗';
    RAISE NOTICE '║           🔴 NO-GO - CRITICAL ISSUES DETECTED              ║';
    RAISE NOTICE '╚════════════════════════════════════════════════════════════╝';
    RAISE NOTICE '';
    RAISE NOTICE 'Critical security controls are NOT functional.';
    RAISE NOTICE 'DO NOT deploy to staging or production.';
    RAISE NOTICE '';
    RAISE NOTICE 'Required Actions:';
    RAISE NOTICE '  1. Review failed tests above';
    RAISE NOTICE '  2. Re-run database migration';
    RAISE NOTICE '  3. Execute qsanctum-security-qa.sql';
    RAISE NOTICE '  4. Re-run this validator';
  END IF;
  
  RAISE NOTICE '';
  RAISE NOTICE '════════════════════════════════════════════════════════════';
  RAISE NOTICE 'Validation completed at: %', NOW();
  RAISE NOTICE '════════════════════════════════════════════════════════════';
  
END $$;
