-- ============================================================================
-- QSanctum Security QA Test Script - Phase 1
-- ============================================================================
-- Purpose: Validate rate limiting, audit logging, and RLS policies
-- for qsanctum_signatures and qsanctum_signature_emails tables
-- ============================================================================

-- Prerequisites:
-- 1. Run this script in Supabase SQL Editor or staging environment
-- 2. Have admin and non-admin test users ready
-- 3. Clear test data before running: DELETE FROM qsanctum_signature_attempts WHERE ip_address = '192.168.1.100';

-- ============================================================================
-- TEST 1: Rate Limiting - Verify IP-based throttling (10 attempts/hour)
-- ============================================================================
DO $$
DECLARE
  test_ip inet := '192.168.1.100';
  attempt_count integer;
  i integer;
  rate_limit_hit boolean := false;
BEGIN
  RAISE NOTICE '=== TEST 1: Rate Limiting ===';
  
  -- Clear previous test data
  DELETE FROM public.qsanctum_signature_attempts WHERE ip_address = test_ip;
  
  -- Simulate 12 signature attempts from the same IP
  FOR i IN 1..12 LOOP
    BEGIN
      PERFORM public.record_signature_attempt(test_ip);
      RAISE NOTICE 'Attempt %: Allowed', i;
    EXCEPTION WHEN OTHERS THEN
      IF i > 10 THEN
        rate_limit_hit := true;
        RAISE NOTICE 'Attempt %: BLOCKED by rate limit ✅', i;
      ELSE
        RAISE EXCEPTION 'Unexpected rate limit at attempt %', i;
      END IF;
    END;
  END LOOP;
  
  -- Verify attempt count in database
  SELECT COUNT(*) INTO attempt_count 
  FROM public.qsanctum_signature_attempts 
  WHERE ip_address = test_ip 
    AND created_at > NOW() - INTERVAL '1 hour';
  
  RAISE NOTICE 'Total attempts recorded: %', attempt_count;
  RAISE NOTICE 'Rate limit enforcement: %', CASE WHEN rate_limit_hit THEN '✅ PASS' ELSE '❌ FAIL' END;
  
  -- Verify audit log entry for rate limit violation
  IF EXISTS (
    SELECT 1 FROM public.audit_logs 
    WHERE action = 'qsanctum_rate_limit_exceeded'
      AND created_at > NOW() - INTERVAL '5 minutes'
  ) THEN
    RAISE NOTICE 'Audit log for rate limit: ✅ PASS';
  ELSE
    RAISE NOTICE 'Audit log for rate limit: ❌ FAIL';
  END IF;
  
  -- Cleanup
  DELETE FROM public.qsanctum_signature_attempts WHERE ip_address = test_ip;
END $$;

-- ============================================================================
-- TEST 2: Audit Logging - Verify all operations are logged
-- ============================================================================
DO $$
DECLARE
  test_signature_id uuid;
  test_email_id uuid;
  audit_count integer;
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '=== TEST 2: Audit Logging ===';
  
  -- Test INSERT logging for qsanctum_signatures
  INSERT INTO public.qsanctum_signatures (name, institution, country, ip_address)
  VALUES ('Test User', 'Test Institution', 'Hungary', '192.168.1.200')
  RETURNING id INTO test_signature_id;
  
  -- Verify INSERT audit log
  SELECT COUNT(*) INTO audit_count 
  FROM public.audit_logs 
  WHERE action = 'qsanctum_signature_insert'
    AND resource_id = test_signature_id::text
    AND created_at > NOW() - INTERVAL '1 minute';
  
  RAISE NOTICE 'INSERT audit log: %', CASE WHEN audit_count > 0 THEN '✅ PASS' ELSE '❌ FAIL' END;
  
  -- Test UPDATE logging for qsanctum_signatures
  UPDATE public.qsanctum_signatures 
  SET country = 'Austria' 
  WHERE id = test_signature_id;
  
  SELECT COUNT(*) INTO audit_count 
  FROM public.audit_logs 
  WHERE action = 'qsanctum_signature_update'
    AND resource_id = test_signature_id::text
    AND created_at > NOW() - INTERVAL '1 minute';
  
  RAISE NOTICE 'UPDATE audit log: %', CASE WHEN audit_count > 0 THEN '✅ PASS' ELSE '❌ FAIL' END;
  
  -- Test email INSERT logging with PII hashing
  INSERT INTO public.qsanctum_signature_emails (signature_id, email)
  VALUES (test_signature_id, 'test@example.com')
  RETURNING id INTO test_email_id;
  
  -- Verify email is HASHED in audit log
  SELECT COUNT(*) INTO audit_count 
  FROM public.audit_logs 
  WHERE action = 'qsanctum_email_insert'
    AND resource_id = test_email_id::text
    AND new_values->>'email' LIKE 'sha256:%'
    AND created_at > NOW() - INTERVAL '1 minute';
  
  RAISE NOTICE 'Email PII hashing: %', CASE WHEN audit_count > 0 THEN '✅ PASS' ELSE '❌ FAIL' END;
  
  -- Test DELETE logging
  DELETE FROM public.qsanctum_signature_emails WHERE id = test_email_id;
  
  SELECT COUNT(*) INTO audit_count 
  FROM public.audit_logs 
  WHERE action = 'qsanctum_email_delete'
    AND resource_id = test_email_id::text
    AND created_at > NOW() - INTERVAL '1 minute';
  
  RAISE NOTICE 'DELETE audit log: %', CASE WHEN audit_count > 0 THEN '✅ PASS' ELSE '❌ FAIL' END;
  
  -- Cleanup
  DELETE FROM public.qsanctum_signatures WHERE id = test_signature_id;
END $$;

-- ============================================================================
-- TEST 3: RLS Policies - Verify non-admin users cannot DELETE/UPDATE
-- ============================================================================
-- NOTE: This test requires executing as a non-admin authenticated user
-- Run this in a separate session with a non-admin user token
-- ============================================================================

-- Simulate non-admin user attempting DELETE
-- Expected: Policy violation error
-- 
-- SET ROLE authenticated;  -- Simulates non-admin user
-- 
-- DELETE FROM public.qsanctum_signatures WHERE id = '<test-uuid>';
-- -- Expected error: new row violates row-level security policy
-- 
-- DELETE FROM public.qsanctum_signature_emails WHERE id = '<test-uuid>';
-- -- Expected error: new row violates row-level security policy
-- 
-- UPDATE public.qsanctum_signatures SET country = 'Test' WHERE id = '<test-uuid>';
-- -- Expected error: new row violates row-level security policy

-- ============================================================================
-- TEST 4: Admin User Permissions - Verify admin CAN delete/update
-- ============================================================================
-- NOTE: This test requires executing as an admin user
-- Run this in a separate session with an admin user token
-- ============================================================================

-- Simulate admin user attempting DELETE
-- Expected: Success
-- 
-- SET ROLE authenticated;  -- Simulates admin user (with admin role in user_roles table)
-- 
-- DELETE FROM public.qsanctum_signatures WHERE id = '<test-uuid>';
-- -- Expected: Success (1 row affected)
-- 
-- DELETE FROM public.qsanctum_signature_emails WHERE id = '<test-uuid>';
-- -- Expected: Success (1 row affected)

-- ============================================================================
-- TEST 5: Verify Audit Log Structure and Data Integrity
-- ============================================================================
DO $$
DECLARE
  log_record RECORD;
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '=== TEST 5: Audit Log Integrity ===';
  
  -- Check recent QSanctum audit logs
  FOR log_record IN 
    SELECT 
      action,
      resource_type,
      success,
      created_at,
      metadata,
      new_values
    FROM public.audit_logs
    WHERE action LIKE 'qsanctum%'
      AND created_at > NOW() - INTERVAL '10 minutes'
    ORDER BY created_at DESC
    LIMIT 5
  LOOP
    RAISE NOTICE 'Action: %, Success: %, Time: %', 
      log_record.action, 
      log_record.success, 
      log_record.created_at;
  END LOOP;
  
  -- Verify no PII in audit logs (emails should be hashed)
  IF EXISTS (
    SELECT 1 FROM public.audit_logs
    WHERE action LIKE 'qsanctum%'
      AND (
        new_values::text LIKE '%@%' 
        OR old_values::text LIKE '%@%'
      )
      AND new_values::text NOT LIKE '%sha256:%'
      AND created_at > NOW() - INTERVAL '10 minutes'
  ) THEN
    RAISE NOTICE 'PII leak detected in audit logs: ❌ FAIL';
  ELSE
    RAISE NOTICE 'No PII in audit logs: ✅ PASS';
  END IF;
END $$;

-- ============================================================================
-- TEST 6: Rate Limit Function Permissions
-- ============================================================================
DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '=== TEST 6: Function Permissions ===';
  
  -- Verify functions exist and are accessible
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'check_signature_rate_limit'
  ) THEN
    RAISE NOTICE 'check_signature_rate_limit function: ✅ EXISTS';
  ELSE
    RAISE NOTICE 'check_signature_rate_limit function: ❌ MISSING';
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'record_signature_attempt'
  ) THEN
    RAISE NOTICE 'record_signature_attempt function: ✅ EXISTS';
  ELSE
    RAISE NOTICE 'record_signature_attempt function: ❌ MISSING';
  END IF;
END $$;

-- ============================================================================
-- SUMMARY
-- ============================================================================
RAISE NOTICE '';
RAISE NOTICE '=== QA TEST SUMMARY ===';
RAISE NOTICE 'Review the results above to verify:';
RAISE NOTICE '1. ✅ Rate limiting blocks >10 attempts/hour per IP';
RAISE NOTICE '2. ✅ All INSERT/UPDATE/DELETE operations are audited';
RAISE NOTICE '3. ✅ Email PII is hashed (sha256:...) in audit logs';
RAISE NOTICE '4. ✅ Non-admin users cannot DELETE/UPDATE signatures';
RAISE NOTICE '5. ✅ Admin users CAN delete/update signatures';
RAISE NOTICE '6. ✅ Audit logs contain no raw email addresses';
RAISE NOTICE '';
RAISE NOTICE 'Manual tests required:';
RAISE NOTICE '- Run TEST 3 as non-admin user (expect policy violations)';
RAISE NOTICE '- Run TEST 4 as admin user (expect success)';
RAISE NOTICE '';
RAISE NOTICE 'If all tests pass, Phase 1 Step 1 (QSanctum PII) is COMPLETE ✅';
