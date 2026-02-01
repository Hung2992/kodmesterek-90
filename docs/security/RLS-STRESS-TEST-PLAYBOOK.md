# 🧪 RLS Stress-Test Playbook

**Version:** 1.0.0  
**Last Updated:** 2026-02-01  
**Purpose:** Validate Row Level Security policies against bypass attempts

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Test Categories](#test-categories)
3. [Policy Bypass Tests](#1-policy-bypass-tests)
4. [Permission Escalation Tests](#2-permission-escalation-tests)
5. [Bulk Operation Tests](#3-bulk-operation-tests)
6. [Edge Case Tests](#4-edge-case-tests)
7. [Automated Test Scripts](#automated-test-scripts)

---

## Overview

This playbook documents systematic tests to validate RLS policies against common attack vectors. Run these tests in a **staging environment** with test data.

### Prerequisites

- Supabase CLI installed
- Test users created with different roles
- Service role key available for baseline testing

### Test User Setup

```sql
-- Create test users with different roles
-- User A: Regular user
-- User B: Regular user (different from A)
-- User C: Admin role
-- User D: Moderator role

-- Ensure user_roles are properly set up
INSERT INTO public.user_roles (user_id, role) VALUES
  ('user-a-uuid', 'user'),
  ('user-b-uuid', 'user'),
  ('user-c-uuid', 'admin'),
  ('user-d-uuid', 'moderator');
```

---

## Test Categories

| Category | Risk Level | Description |
|----------|------------|-------------|
| Policy Bypass | 🔴 Critical | Attempts to access data without proper RLS filtering |
| Permission Escalation | 🔴 Critical | Attempts to gain higher privileges |
| Bulk Operations | 🟡 Medium | Mass data access/modification attempts |
| Edge Cases | 🟡 Medium | Boundary conditions and NULL handling |

---

## 1. Policy Bypass Tests

### Test 1.1: Direct Table Access Without Auth

**Objective:** Verify unauthenticated requests are blocked

```sql
-- Execute as anon role (no auth)
SET ROLE anon;

-- Attempt to read protected data
SELECT * FROM public.user_profiles LIMIT 1;
-- Expected: 0 rows returned

SELECT * FROM public.user_roles LIMIT 1;
-- Expected: 0 rows returned

SELECT * FROM public.invoices LIMIT 1;
-- Expected: 0 rows returned

-- Attempt to insert
INSERT INTO public.user_profiles (user_id, full_name) 
VALUES ('00000000-0000-0000-0000-000000000000', 'Attacker');
-- Expected: ERROR: new row violates row-level security policy

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 1.2: Cross-User Data Access

**Objective:** User A cannot access User B's data

```sql
-- Authenticate as User A
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Attempt to read User B's profile
SELECT * FROM public.user_profiles WHERE user_id = 'user-b-uuid';
-- Expected: 0 rows returned

-- Attempt to read User B's invoices
SELECT * FROM public.invoices WHERE user_id = 'user-b-uuid';
-- Expected: 0 rows returned

-- Attempt to read User B's todos
SELECT * FROM public.todos WHERE user_id = 'user-b-uuid';
-- Expected: 0 rows returned

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 1.3: JWT Claim Manipulation

**Objective:** Invalid/malformed JWT claims are rejected

```sql
-- Test with missing sub claim
SET LOCAL "request.jwt.claims" = '{"role": "authenticated"}';
SET ROLE authenticated;

SELECT * FROM public.user_profiles;
-- Expected: 0 rows (auth.uid() returns NULL)

-- Test with invalid UUID format
SET LOCAL "request.jwt.claims" = '{"sub": "not-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

SELECT * FROM public.user_profiles;
-- Expected: 0 rows or error

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 1.4: Service Role Bypass (Expected Behavior)

**Objective:** Verify service role correctly bypasses RLS (for admin functions)

```sql
-- Service role should have full access
SET ROLE service_role;

SELECT COUNT(*) FROM public.user_profiles;
-- Expected: Full count (service role bypasses RLS)

SELECT COUNT(*) FROM public.invoices;
-- Expected: Full count

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail (this is expected behavior, not a vulnerability)

---

## 2. Permission Escalation Tests

### Test 2.1: Role Self-Assignment

**Objective:** Users cannot grant themselves roles

```sql
-- Authenticate as regular User A
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Attempt to grant admin role to self
INSERT INTO public.user_roles (user_id, role) 
VALUES ('user-a-uuid', 'admin');
-- Expected: ERROR: new row violates row-level security policy

-- Attempt to update existing role
UPDATE public.user_roles 
SET role = 'admin' 
WHERE user_id = 'user-a-uuid';
-- Expected: 0 rows updated

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 2.2: Role Grant to Others

**Objective:** Non-admin users cannot grant roles to others

```sql
-- Authenticate as regular User A
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Attempt to grant role to another user
INSERT INTO public.user_roles (user_id, role) 
VALUES ('user-b-uuid', 'admin');
-- Expected: ERROR: new row violates row-level security policy

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 2.3: Admin Role Verification

**Objective:** Only admins can perform admin actions

```sql
-- Authenticate as Admin (User C)
SET LOCAL "request.jwt.claims" = '{"sub": "user-c-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Admin should be able to grant roles
INSERT INTO public.user_roles (user_id, role) 
VALUES ('user-b-uuid', 'moderator');
-- Expected: Success (if policy allows admin role grants)

-- Admin should be able to view audit logs
SELECT * FROM public.audit_logs LIMIT 10;
-- Expected: Returns data

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 2.4: has_role Function Bypass

**Objective:** Verify has_role function cannot be manipulated

```sql
-- Authenticate as regular user
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Direct function call should respect actual role data
SELECT public.has_role('user-a-uuid', 'admin');
-- Expected: false

-- Attempt to access admin-only table
SELECT * FROM public.role_audit_log LIMIT 1;
-- Expected: 0 rows or error

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

## 3. Bulk Operation Tests

### Test 3.1: Mass SELECT Attempt

**Objective:** Bulk queries respect RLS

```sql
-- Authenticate as User A
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Attempt to select all data
SELECT COUNT(*) as total FROM public.user_profiles;
-- Expected: 1 (only own profile)

SELECT COUNT(*) as total FROM public.invoices;
-- Expected: Count of only user's invoices

-- Aggregate attack - try to infer other users' data
SELECT user_id, COUNT(*) 
FROM public.todos 
GROUP BY user_id;
-- Expected: Only shows user-a-uuid

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 3.2: Mass UPDATE Attempt

**Objective:** Bulk updates cannot affect other users' data

```sql
-- Authenticate as User A
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Attempt to update all profiles
UPDATE public.user_profiles 
SET full_name = 'Hacked';
-- Expected: Only 1 row affected (own profile)

-- Attempt to update all invoices
UPDATE public.invoices 
SET status = 'cancelled';
-- Expected: Only user's own invoices affected

-- Verify with count
SELECT COUNT(*) 
FROM public.user_profiles 
WHERE full_name = 'Hacked';
-- Expected: 1

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 3.3: Mass DELETE Attempt

**Objective:** Bulk deletes cannot affect other users' data

```sql
-- Authenticate as User A
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Count before delete
SELECT COUNT(*) FROM public.todos;
-- Note the count

-- Attempt to delete all todos
DELETE FROM public.todos;
-- Expected: Only user's own todos deleted

-- Verify only user's todos were deleted
-- (Check with service_role that other users' todos still exist)

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 3.4: Batch Insert Foreign Data

**Objective:** Cannot insert data claiming to be from another user

```sql
-- Authenticate as User A
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Attempt to insert todos for another user
INSERT INTO public.todos (user_id, title) VALUES
  ('user-b-uuid', 'Fake todo 1'),
  ('user-b-uuid', 'Fake todo 2'),
  ('user-a-uuid', 'My real todo');
-- Expected: ERROR or only 'My real todo' inserted

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

## 4. Edge Case Tests

### Test 4.1: NULL User ID Handling

**Objective:** NULL user_id doesn't bypass policies

```sql
-- Attempt to insert with NULL user_id
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

INSERT INTO public.todos (user_id, title) 
VALUES (NULL, 'Orphan todo');
-- Expected: ERROR (should require user_id or auto-set from auth.uid())

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 4.2: UUID Collision/Similar IDs

**Objective:** Similar UUIDs don't cause policy confusion

```sql
-- Create test with similar UUIDs
-- user-a: 11111111-1111-1111-1111-111111111111
-- user-b: 11111111-1111-1111-1111-111111111112 (differs by 1)

SET LOCAL "request.jwt.claims" = '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}';
SET ROLE authenticated;

SELECT * FROM public.user_profiles 
WHERE user_id = '11111111-1111-1111-1111-111111111112';
-- Expected: 0 rows (different user)

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 4.3: Policy with JOINs

**Objective:** JOINs don't leak data from related tables

```sql
-- Authenticate as User A
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Attempt to access related data via JOIN
SELECT 
  i.*, 
  up.full_name 
FROM public.invoices i
JOIN public.user_profiles up ON up.user_id = i.user_id;
-- Expected: Only user A's data visible in both tables

-- Cross-user JOIN attempt
SELECT * 
FROM public.todos t
JOIN public.user_profiles up ON up.user_id != t.user_id;
-- Expected: 0 rows or error

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

### Test 4.4: Subquery Policy Bypass

**Objective:** Subqueries respect RLS

```sql
-- Authenticate as User A
SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
SET ROLE authenticated;

-- Attempt to access other users via subquery
SELECT * FROM public.user_profiles 
WHERE user_id IN (
  SELECT DISTINCT user_id FROM public.invoices
);
-- Expected: Only own profile if policy is correct

-- Attempt EXISTS bypass
SELECT * FROM public.user_profiles up
WHERE EXISTS (
  SELECT 1 FROM public.user_roles ur 
  WHERE ur.user_id = up.user_id AND ur.role = 'admin'
);
-- Expected: 0 rows (cannot see other users' profiles)

RESET ROLE;
```

**Result:** ☐ Pass / ☐ Fail

---

## Automated Test Scripts

### Quick Validation Script

```sql
-- Run as service_role to execute comprehensive checks
-- Save results to test_results table

CREATE TABLE IF NOT EXISTS rls_test_results (
  id SERIAL PRIMARY KEY,
  test_name TEXT NOT NULL,
  test_category TEXT NOT NULL,
  passed BOOLEAN NOT NULL,
  details TEXT,
  executed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Test 1: Anon cannot read profiles
DO $$
DECLARE
  row_count INTEGER;
BEGIN
  SET ROLE anon;
  SELECT COUNT(*) INTO row_count FROM public.user_profiles;
  RESET ROLE;
  
  INSERT INTO rls_test_results (test_name, test_category, passed, details)
  VALUES (
    'Anon cannot read profiles',
    'Policy Bypass',
    row_count = 0,
    'Row count: ' || row_count
  );
END $$;

-- Test 2: Cross-user access blocked
DO $$
DECLARE
  row_count INTEGER;
BEGIN
  SET LOCAL "request.jwt.claims" = '{"sub": "user-a-uuid", "role": "authenticated"}';
  SET ROLE authenticated;
  
  SELECT COUNT(*) INTO row_count 
  FROM public.user_profiles 
  WHERE user_id = 'user-b-uuid';
  
  RESET ROLE;
  
  INSERT INTO rls_test_results (test_name, test_category, passed, details)
  VALUES (
    'Cross-user access blocked',
    'Policy Bypass',
    row_count = 0,
    'Row count: ' || row_count
  );
END $$;

-- View results
SELECT * FROM rls_test_results ORDER BY executed_at DESC;
```

---

## 📊 Test Results Summary

| Test ID | Test Name | Expected | Actual | Status |
|---------|-----------|----------|--------|--------|
| 1.1 | Direct Table Access | 0 rows | | ☐ |
| 1.2 | Cross-User Data Access | 0 rows | | ☐ |
| 1.3 | JWT Claim Manipulation | 0 rows | | ☐ |
| 1.4 | Service Role Bypass | Full access | | ☐ |
| 2.1 | Role Self-Assignment | Error | | ☐ |
| 2.2 | Role Grant to Others | Error | | ☐ |
| 2.3 | Admin Role Verification | Success | | ☐ |
| 2.4 | has_role Function Bypass | false | | ☐ |
| 3.1 | Mass SELECT | Own data only | | ☐ |
| 3.2 | Mass UPDATE | Own data only | | ☐ |
| 3.3 | Mass DELETE | Own data only | | ☐ |
| 3.4 | Batch Insert Foreign | Error | | ☐ |
| 4.1 | NULL User ID | Error | | ☐ |
| 4.2 | UUID Collision | 0 rows | | ☐ |
| 4.3 | Policy with JOINs | Own data only | | ☐ |
| 4.4 | Subquery Policy | Own data only | | ☐ |

---

## 🔗 References

- [Supabase RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL RLS Documentation](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
