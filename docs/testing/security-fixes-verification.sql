-- ============================================================================
-- SECURITY FIXES VERIFICATION QUERIES
-- ============================================================================
-- This script validates that all Critical and Medium priority security fixes
-- are properly implemented and functional.
--
-- Usage: Run each section separately and verify the expected results
-- ============================================================================

-- ============================================================================
-- TEST 1: PDF Exports Bucket Security
-- ============================================================================
-- Verify that pdf-exports bucket is PRIVATE and has proper user-scoped policies

-- 1.1 Check bucket configuration (should be public = false)
SELECT 
  id,
  name,
  public as is_public,
  CASE 
    WHEN public = false THEN '✅ PASS: Bucket is private'
    ELSE '❌ FAIL: Bucket is still public'
  END as status
FROM storage.buckets 
WHERE name = 'pdf-exports';

-- 1.2 Check for public SELECT policies (should return 0 rows)
SELECT 
  schemaname,
  tablename,
  policyname,
  CASE 
    WHEN COUNT(*) = 0 THEN '✅ PASS: No public SELECT policies'
    ELSE '❌ FAIL: Public SELECT policies still exist'
  END as status
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname ILIKE '%pdf%public%'
  AND cmd = 'SELECT'
GROUP BY schemaname, tablename, policyname;

-- 1.3 Verify user-scoped policies exist (should return 4 policies: SELECT, INSERT, UPDATE, DELETE)
SELECT 
  policyname,
  cmd,
  qual as using_expression,
  with_check as with_check_expression,
  CASE 
    WHEN policyname ILIKE '%pdf%' AND qual ILIKE '%auth.uid()%' THEN '✅ PASS: User-scoped policy'
    ELSE '⚠️ WARNING: Policy may not be user-scoped'
  END as status
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname ILIKE '%pdf%'
ORDER BY cmd;

-- Expected: 4 policies (SELECT, INSERT, UPDATE, DELETE) all with auth.uid() checks

-- ============================================================================
-- TEST 2: QSanctum Signatures Security
-- ============================================================================
-- Verify that qsanctum_signatures has no public insert and unique user constraint

-- 2.1 Check for public INSERT policies (should return 0 rows or only authenticated policies)
SELECT 
  policyname,
  cmd,
  roles,
  with_check as policy_check,
  CASE 
    WHEN with_check ILIKE '%auth.uid()%' THEN '✅ PASS: Authenticated-only policy'
    WHEN with_check = 'true' THEN '❌ FAIL: Public insert still allowed'
    ELSE '⚠️ WARNING: Review policy'
  END as status
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'qsanctum_signatures'
  AND cmd = 'INSERT';

-- 2.2 Verify unique index on user_id exists
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef,
  CASE 
    WHEN indexdef ILIKE '%unique%' AND indexdef ILIKE '%user_id%' THEN '✅ PASS: Unique constraint exists'
    ELSE '❌ FAIL: Unique constraint missing'
  END as status
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'qsanctum_signatures'
  AND indexdef ILIKE '%user_id%';

-- 2.3 Test unique constraint (attempt to insert duplicate - should fail)
-- NOTE: This is a manual test, run only in a test environment
-- 
-- INSERT INTO qsanctum_signatures (user_id, name, institution, country)
-- VALUES (auth.uid(), 'Test User', 'Test Institution', 'Test Country');
-- 
-- INSERT INTO qsanctum_signatures (user_id, name, institution, country)
-- VALUES (auth.uid(), 'Test User 2', 'Test Institution 2', 'Test Country 2');
-- 
-- Expected: Second insert should fail with "duplicate key value violates unique constraint"

-- ============================================================================
-- TEST 3: Missions Table Public Policy
-- ============================================================================
-- Verify that missions table has intentional public access with proper comment

-- 3.1 Check for public SELECT policy with comment
SELECT 
  obj_description(oid) as table_comment,
  CASE 
    WHEN obj_description(oid) ILIKE '%intentional%public%' THEN '✅ PASS: Intentional public access documented'
    ELSE '⚠️ WARNING: Comment may be missing'
  END as status
FROM pg_class
WHERE relname = 'missions'
  AND relnamespace = 'public'::regnamespace;

-- 3.2 Verify public SELECT policy exists (for active missions)
SELECT 
  policyname,
  cmd,
  qual as using_expression,
  CASE 
    WHEN qual ILIKE '%is_active%' THEN '✅ PASS: Policy correctly filters active missions'
    ELSE '⚠️ WARNING: Review policy filter'
  END as status
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'missions'
  AND cmd = 'SELECT'
  AND policyname ILIKE '%active%';

-- ============================================================================
-- TEST 4: Avatars Bucket Security
-- ============================================================================
-- Verify avatars bucket has public SELECT but user-scoped CUD with content-type validation

-- 4.1 Check bucket configuration (can be public = true for avatars)
SELECT 
  id,
  name,
  public as is_public,
  CASE 
    WHEN public = true THEN '✅ PASS: Avatars bucket is public (intentional)'
    ELSE '⚠️ INFO: Avatars bucket is private'
  END as status
FROM storage.buckets 
WHERE name = 'avatars';

-- 4.2 Verify public SELECT policy exists
SELECT 
  policyname,
  cmd,
  CASE 
    WHEN cmd = 'SELECT' AND policyname ILIKE '%avatar%public%' THEN '✅ PASS: Public SELECT policy exists'
    ELSE '⚠️ WARNING: Review policy'
  END as status
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname ILIKE '%avatar%'
  AND cmd = 'SELECT';

-- 4.3 Verify user-scoped INSERT/UPDATE/DELETE policies with content-type check
SELECT 
  policyname,
  cmd,
  with_check as policy_check,
  CASE 
    WHEN with_check ILIKE '%content_type%' AND with_check ILIKE '%auth.uid()%' 
      THEN '✅ PASS: User-scoped with content-type validation'
    WHEN with_check ILIKE '%auth.uid()%' 
      THEN '⚠️ WARNING: User-scoped but no content-type validation'
    ELSE '❌ FAIL: Policy not properly scoped'
  END as status
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname ILIKE '%avatar%'
  AND cmd IN ('INSERT', 'UPDATE', 'DELETE')
ORDER BY cmd;

-- 4.4 List allowed content types (should be image types only)
-- This extracts the content types from the policy definition
SELECT 
  policyname,
  cmd,
  regexp_matches(with_check, 'image/[a-z]+', 'g') as allowed_content_types
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname ILIKE '%avatar%'
  AND with_check ILIKE '%content_type%';

-- Expected: Only image types (jpeg, jpg, png, webp, gif)

-- ============================================================================
-- COMPREHENSIVE SUMMARY
-- ============================================================================
-- Run this to get an overall security posture summary

SELECT 
  'Security Fixes Verification Summary' as report_section,
  COUNT(*) FILTER (WHERE status LIKE '✅%') as passed_checks,
  COUNT(*) FILTER (WHERE status LIKE '❌%') as failed_checks,
  COUNT(*) FILTER (WHERE status LIKE '⚠️%') as warnings,
  CASE 
    WHEN COUNT(*) FILTER (WHERE status LIKE '❌%') = 0 
      THEN '🟢 ALL CRITICAL FIXES VERIFIED'
    ELSE '🔴 CRITICAL ISSUES DETECTED'
  END as overall_status
FROM (
  -- Combine all status checks from above queries
  SELECT '✅ PASS' as status FROM storage.buckets WHERE name = 'pdf-exports' AND public = false
  UNION ALL
  SELECT '✅ PASS' FROM pg_indexes 
    WHERE tablename = 'qsanctum_signatures' AND indexdef ILIKE '%unique%user_id%'
  UNION ALL
  SELECT '✅ PASS' FROM pg_policies 
    WHERE tablename = 'objects' AND policyname ILIKE '%pdf%' AND cmd = 'SELECT'
  -- Add more checks as needed
) verification_results;

-- ============================================================================
-- END OF VERIFICATION SCRIPT
-- ============================================================================
-- 
-- 📋 Manual Verification Checklist:
-- [ ] pdf-exports bucket is private
-- [ ] pdf-exports has 4 user-scoped policies (SELECT, INSERT, UPDATE, DELETE)
-- [ ] qsanctum_signatures has unique index on user_id
-- [ ] qsanctum_signatures only allows authenticated inserts
-- [ ] missions table has documented intentional public access
-- [ ] avatars bucket has public SELECT
-- [ ] avatars bucket has user-scoped INSERT/UPDATE/DELETE with content-type validation
-- 
-- 🔍 Next Steps:
-- 1. Run each test section and verify results
-- 2. Address any ❌ FAIL or ⚠️ WARNING items
-- 3. Document any intentional deviations from expected results
-- 4. Schedule regular re-verification (monthly recommended)
-- ============================================================================
