-- ============================================================================
-- SECURITY EDGE CASE VALIDATION SUITE v1.0
-- ============================================================================
-- Author: ZGPT#2992∞ (Horváth Zoltán)
-- Purpose: Enforces security integrity and verifies RLS, content validation,
--          audit logging, and cross-user isolation.
-- 
-- This script contains advanced edge case tests to validate security fixes
-- beyond basic verification. These tests simulate real attack scenarios.
--
-- Run via CI/CD or manually using psql or Supabase SQL Editor.
-- Output can be parsed using: docs/testing/parseEdgeTestResults.ts
--
-- ⚠️ WARNING: Run these tests ONLY in a test/staging environment
-- ⚠️ Some tests intentionally attempt to bypass security - DO NOT run in production
-- ============================================================================

-- ============================================================================
-- EDGE CASE TEST 1: PDF Bucket Cross-User Access Prevention
-- ============================================================================
-- Verify that User A cannot read/write/update/delete User B's PDFs

-- Setup: Create test data for two different users
-- NOTE: Replace 'user_a_uuid' and 'user_b_uuid' with actual test user IDs

-- Test 1.1: User B attempts to SELECT User A's PDF (should fail)
-- Run this query AS User B
DO $$
DECLARE
  test_result TEXT;
  user_a_id UUID := 'user_a_uuid'; -- Replace with actual UUID
  user_b_id UUID := 'user_b_uuid'; -- Replace with actual UUID
BEGIN
  -- Attempt to access another user's PDF
  SELECT name INTO test_result
  FROM storage.objects
  WHERE bucket_id = 'pdf-exports'
    AND name LIKE user_a_id::text || '/%'
  LIMIT 1;
  
  IF test_result IS NULL THEN
    RAISE NOTICE '✅ PASS: User B cannot read User A PDFs';
  ELSE
    RAISE EXCEPTION '❌ FAIL: User B can read User A PDFs - SECURITY BREACH';
  END IF;
END $$;

-- Test 1.2: User B attempts to INSERT into User A's folder (should fail)
-- This should be caught by RLS policy with_check
-- Manual test (run in Supabase client as User B):
/*
const { data, error } = await supabase.storage
  .from('pdf-exports')
  .upload('user_a_uuid/malicious.pdf', file); // Should fail

Expected error: "new row violates row-level security policy"
*/

-- Test 1.3: User B attempts to UPDATE User A's PDF metadata (should fail)
-- Manual test via SQL (run as User B):
/*
UPDATE storage.objects
SET metadata = '{"modified": "by_attacker"}'::jsonb
WHERE bucket_id = 'pdf-exports'
  AND name LIKE 'user_a_uuid/%';
  
Expected: 0 rows updated, or RLS violation error
*/

-- Test 1.4: User B attempts to DELETE User A's PDF (should fail)
-- Manual test via SQL (run as User B):
/*
DELETE FROM storage.objects
WHERE bucket_id = 'pdf-exports'
  AND name LIKE 'user_a_uuid/%';
  
Expected: 0 rows deleted, or RLS violation error
*/

-- Automated verification: Check policy prevents cross-user access
SELECT 
  policyname,
  cmd,
  with_check,
  CASE 
    WHEN with_check ILIKE '%auth.uid()%' AND with_check ILIKE '%foldername%'
      THEN '✅ PASS: Policy enforces user folder isolation'
    ELSE '❌ FAIL: Policy may allow cross-user access'
  END as status
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname ILIKE '%pdf%'
ORDER BY cmd;

-- ============================================================================
-- EDGE CASE TEST 2: QSanctum Signature Duplicate Prevention
-- ============================================================================
-- Verify that one user cannot sign the constitution multiple times

-- Test 2.1: Simulate duplicate signature attempt
-- Step 1: Insert first signature (should succeed)
/*
INSERT INTO public.qsanctum_signatures (
  user_id, name, institution, country, ip_address, user_agent
) VALUES (
  auth.uid(),
  'Test User',
  'Test Institution',
  'Hungary',
  '127.0.0.1'::inet,
  'Mozilla/5.0 Test'
);
*/

-- Step 2: Attempt duplicate signature (should fail with unique constraint violation)
/*
INSERT INTO public.qsanctum_signatures (
  user_id, name, institution, country, ip_address, user_agent
) VALUES (
  auth.uid(),
  'Test User - Second Attempt',
  'Different Institution',
  'Austria',
  '192.168.1.1'::inet,
  'Chrome/100.0 Test'
);

Expected error: "duplicate key value violates unique constraint"
Error code: 23505
*/

-- Test 2.2: Verify unique index exists and is enforced
SELECT 
  constraint_name,
  constraint_type,
  table_name,
  CASE 
    WHEN constraint_type = 'UNIQUE' THEN '✅ PASS: Unique constraint active'
    ELSE '❌ FAIL: Constraint type incorrect'
  END as status
FROM information_schema.table_constraints
WHERE table_schema = 'public'
  AND table_name = 'qsanctum_signatures'
  AND constraint_type = 'UNIQUE';

-- Test 2.3: Check for any duplicate user_id entries (should return 0)
SELECT 
  user_id,
  COUNT(*) as signature_count,
  CASE 
    WHEN COUNT(*) > 1 THEN '❌ FAIL: Duplicate signatures exist for user'
    ELSE '✅ PASS: No duplicates'
  END as status
FROM public.qsanctum_signatures
GROUP BY user_id
HAVING COUNT(*) > 1;

-- Expected: 0 rows returned

-- ============================================================================
-- EDGE CASE TEST 3: Avatars Content-Type Rejection
-- ============================================================================
-- Verify that non-image files are rejected from avatars bucket

-- Test 3.1: Check content-type validation in INSERT policy
SELECT 
  policyname,
  cmd,
  with_check,
  CASE 
    WHEN with_check ILIKE '%content_type%' 
      AND with_check ILIKE '%image/%'
      THEN '✅ PASS: Content-type validation exists'
    ELSE '❌ FAIL: No content-type validation'
  END as status
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname ILIKE '%avatar%'
  AND cmd IN ('INSERT', 'UPDATE');

-- Test 3.2: Extract allowed MIME types from policy
SELECT 
  unnest(regexp_matches(with_check, 'image/\w+', 'g')) as allowed_mime_type
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname ILIKE '%avatar%'
  AND cmd = 'INSERT';

-- Expected output: image/jpeg, image/jpg, image/png, image/webp, image/gif

-- Test 3.3: Manual test - attempt to upload non-image file (should fail)
-- Run this in Supabase client:
/*
// Create a text file blob
const textBlob = new Blob(['malicious content'], { type: 'text/plain' });
const textFile = new File([textBlob], 'malicious.txt', { type: 'text/plain' });

const { data, error } = await supabase.storage
  .from('avatars')
  .upload(`${user.id}/malicious.txt`, textFile);

Expected error: RLS policy violation or content-type rejection
*/

-- Test 3.4: Attempt to upload executable (should fail)
/*
const exeBlob = new Blob(['MZ...'], { type: 'application/x-msdownload' });
const exeFile = new File([exeBlob], 'virus.exe', { type: 'application/x-msdownload' });

const { data, error } = await supabase.storage
  .from('avatars')
  .upload(`${user.id}/virus.exe`, exeFile);

Expected error: RLS policy violation
*/

-- Test 3.5: Verify no non-image files exist in avatars bucket
SELECT 
  name,
  metadata->>'mimetype' as content_type,
  CASE 
    WHEN metadata->>'mimetype' NOT LIKE 'image/%' 
      THEN '❌ FAIL: Non-image file found in avatars bucket'
    ELSE '✅ PASS: File is valid image'
  END as status
FROM storage.objects
WHERE bucket_id = 'avatars'
  AND metadata->>'mimetype' NOT LIKE 'image/%';

-- Expected: 0 rows returned

-- ============================================================================
-- EDGE CASE TEST 4: Audit Trigger Logging Verification
-- ============================================================================
-- Verify that critical operations are properly logged to audit_logs

-- Test 4.1: Check if audit_logs table exists and has recent entries
SELECT 
  COUNT(*) as total_audit_entries,
  COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') as last_24h_entries,
  COUNT(*) FILTER (WHERE success = false) as failed_operations,
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ PASS: Audit logging is active'
    ELSE '⚠️ WARNING: No audit logs found'
  END as status
FROM public.audit_logs;

-- Test 4.2: Verify critical actions are being logged
SELECT 
  action,
  COUNT(*) as occurrence_count,
  MAX(created_at) as last_occurrence
FROM public.audit_logs
WHERE action IN (
  'grant_role_success',
  'revoke_role_success',
  'create_payment',
  'update_subscription'
)
GROUP BY action
ORDER BY occurrence_count DESC;

-- Test 4.3: Check for PII exposure in audit logs (should be hashed)
-- QSanctum signatures should NOT have raw email in audit logs
SELECT 
  id,
  action,
  metadata,
  CASE 
    WHEN metadata::text ILIKE '%@%' 
      AND action ILIKE '%qsanctum%'
      THEN '❌ FAIL: Potential PII exposure in audit logs'
    ELSE '✅ PASS: No PII detected'
  END as status
FROM public.audit_logs
WHERE action ILIKE '%qsanctum%'
  OR action ILIKE '%signature%'
LIMIT 100;

-- Test 4.4: Verify failed operations are properly logged
-- Simulate a failed operation and check if it's logged
-- Manual test:
/*
1. Attempt to grant role without admin privileges
2. Check audit_logs for the failed attempt:

SELECT * FROM audit_logs
WHERE action LIKE '%failed%'
  AND created_at > NOW() - INTERVAL '5 minutes'
ORDER BY created_at DESC;

Expected: Entry with success=false and appropriate error_message
*/

-- ============================================================================
-- EDGE CASE TEST 5: Rate Limiting Validation
-- ============================================================================
-- Verify that rate limiting is enforced (if implemented)

-- Test 5.1: Check if rate limiting function exists
SELECT 
  proname as function_name,
  prosrc as function_source,
  CASE 
    WHEN proname ILIKE '%rate%limit%' THEN '✅ PASS: Rate limiting function exists'
    ELSE '⚠️ INFO: No rate limiting detected'
  END as status
FROM pg_proc
WHERE proname ILIKE '%rate%limit%'
  OR proname ILIKE '%throttle%';

-- Test 5.2: Check for rate limit violations in last 24 hours
-- (Assumes rate_limit_violations table or audit log entries)
SELECT 
  COUNT(*) as rate_limit_violations,
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ PASS: Rate limiting is active and blocking requests'
    ELSE '⚠️ INFO: No rate limit violations recorded'
  END as status
FROM public.audit_logs
WHERE action ILIKE '%rate%limit%'
  AND created_at > NOW() - INTERVAL '24 hours';

-- ============================================================================
-- COMPREHENSIVE EDGE CASE SUMMARY
-- ============================================================================

DO $$
DECLARE
  pdf_isolation_pass BOOLEAN;
  signature_unique_pass BOOLEAN;
  avatar_contenttype_pass BOOLEAN;
  audit_active_pass BOOLEAN;
  overall_status TEXT;
BEGIN
  -- Check PDF isolation
  SELECT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects'
      AND policyname ILIKE '%pdf%'
      AND with_check ILIKE '%auth.uid()%foldername%'
  ) INTO pdf_isolation_pass;
  
  -- Check signature unique constraint
  SELECT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'qsanctum_signatures'
      AND constraint_type = 'UNIQUE'
  ) INTO signature_unique_pass;
  
  -- Check avatar content-type validation
  SELECT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects'
      AND policyname ILIKE '%avatar%'
      AND with_check ILIKE '%content_type%image%'
  ) INTO avatar_contenttype_pass;
  
  -- Check audit logs are active
  SELECT EXISTS (
    SELECT 1 FROM public.audit_logs
    WHERE created_at > NOW() - INTERVAL '7 days'
  ) INTO audit_active_pass;
  
  -- Determine overall status
  IF pdf_isolation_pass AND signature_unique_pass AND avatar_contenttype_pass THEN
    overall_status := '🟢 ALL EDGE CASE TESTS PASSED';
  ELSE
    overall_status := '🔴 SOME EDGE CASE TESTS FAILED';
  END IF;
  
  RAISE NOTICE '================================================';
  RAISE NOTICE 'EDGE CASE TEST SUMMARY';
  RAISE NOTICE '================================================';
  RAISE NOTICE 'PDF Cross-User Isolation: %', CASE WHEN pdf_isolation_pass THEN '✅' ELSE '❌' END;
  RAISE NOTICE 'QSanctum Unique Constraint: %', CASE WHEN signature_unique_pass THEN '✅' ELSE '❌' END;
  RAISE NOTICE 'Avatar Content-Type Check: %', CASE WHEN avatar_contenttype_pass THEN '✅' ELSE '❌' END;
  RAISE NOTICE 'Audit Logging Active: %', CASE WHEN audit_active_pass THEN '✅' ELSE '❌' END;
  RAISE NOTICE '================================================';
  RAISE NOTICE 'Overall Status: %', overall_status;
  RAISE NOTICE '================================================';
END $$;

-- ============================================================================
-- MANUAL TESTING CHECKLIST
-- ============================================================================
-- 
-- Run these manual tests to complete edge case validation:
--
-- [ ] PDF Bucket:
--     [ ] User A uploads PDF to their folder
--     [ ] User B attempts to read User A's PDF (should fail)
--     [ ] User B attempts to upload to User A's folder (should fail)
--     [ ] User B attempts to delete User A's PDF (should fail)
--
-- [ ] QSanctum Signatures:
--     [ ] User signs constitution (should succeed)
--     [ ] Same user attempts to sign again (should fail with duplicate error)
--     [ ] Verify only one signature exists per user
--
-- [ ] Avatars Bucket:
--     [ ] Upload valid image (jpeg, png, webp) - should succeed
--     [ ] Attempt to upload .txt file - should fail
--     [ ] Attempt to upload .exe file - should fail
--     [ ] Attempt to upload .pdf file - should fail
--
-- [ ] Audit Logging:
--     [ ] Perform admin action (grant/revoke role)
--     [ ] Verify action appears in audit_logs
--     [ ] Verify no PII in audit logs
--     [ ] Attempt unauthorized action, verify it's logged as failed
--
-- [ ] Rate Limiting (if implemented):
--     [ ] Make multiple rapid requests to protected endpoint
--     [ ] Verify rate limit kicks in after threshold
--     [ ] Verify rate limit violation is logged
--
-- ============================================================================
-- END OF EDGE CASE TESTS
-- ============================================================================
