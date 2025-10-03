# QSanctum Security Go/No-Go Checklist

## Phase 1 Step 1: QSanctum PII Exposure Fix

**Last Updated:** 2025-01-XX  
**Status:** 🔴 PENDING VALIDATION

---

## Automated Tests (SQL Validation)

Run `qsanctum-go-nogo-validator.sql` to automatically check these items:

| # | Test | Status | Criteria | Auto-Check |
|---|------|--------|----------|------------|
| 1 | **Rate Limiting** | ⬜ | Blocks >10 attempts/hour per IP | ✅ Yes |
| 2 | **Audit Logging (INSERT)** | ⬜ | All signature INSERTs logged | ✅ Yes |
| 3 | **Audit Logging (UPDATE)** | ⬜ | All signature UPDATEs logged | ✅ Yes |
| 4 | **Audit Logging (DELETE)** | ⬜ | All signature/email DELETEs logged | ✅ Yes |
| 5 | **PII Hashing** | ⬜ | Email addresses hashed as `sha256:...` | ✅ Yes |
| 6 | **No PII Leakage** | ⬜ | No raw emails in audit logs | ✅ Yes |
| 7 | **Security Functions** | ⬜ | All 4 functions deployed | ✅ Yes |

**Automated Test Score:** `0 / 7` (**0%**)

---

## Manual Tests (Requires User Sessions)

These tests require authenticated user sessions and cannot be automated:

| # | Test | Status | Criteria | How to Test |
|---|------|--------|----------|-------------|
| 8 | **Non-Admin RLS (DELETE)** | ⬜ | Non-admin CANNOT delete signatures | Login as non-admin → try DELETE → expect error |
| 9 | **Non-Admin RLS (UPDATE)** | ⬜ | Non-admin CANNOT update signatures | Login as non-admin → try UPDATE → expect error |
| 10 | **Admin Permissions (DELETE)** | ⬜ | Admin CAN delete signatures | Login as admin → DELETE test signature → success |
| 11 | **Admin Permissions (UPDATE)** | ⬜ | Admin CAN update signatures | Login as admin → UPDATE test signature → success |

**Manual Test Score:** `0 / 4` (**0%**)

---

## Overall Readiness

| Metric | Status | Notes |
|--------|--------|-------|
| **Automated Tests** | ⬜ 0% | Run `qsanctum-go-nogo-validator.sql` |
| **Manual Tests** | ⬜ 0% | Follow test scenarios above |
| **Overall Score** | 🔴 **0 / 11 (0%)** | Threshold: ≥10/11 for GO |

---

## Go/No-Go Decision Matrix

| Readiness % | Status | Action |
|-------------|--------|--------|
| **100%** (11/11) | 🟢 **GO FOR STAGING** | Proceed to Phase 1 Step 2 |
| **91-99%** (10/11) | 🟡 **CONDITIONAL GO** | Review failed test, staging OK, production blocked |
| **<91%** (<10/11) | 🔴 **NO-GO** | Critical issues, do NOT deploy |

---

## Current Status: 🔴 **NO-GO FOR DEPLOYMENT**

### Required Actions Before Staging:

1. ✅ Run database migration (completed)
2. ⬜ Execute `qsanctum-security-qa.sql` in Supabase SQL Editor
3. ⬜ Run `qsanctum-go-nogo-validator.sql` for automated validation
4. ⬜ Perform manual RLS tests (tests 8-11)
5. ⬜ Verify all tests pass (≥10/11)
6. ⬜ Update this checklist with results
7. ⬜ Obtain approval from security lead

---

## Quick Start Guide

### Step 1: Run Automated Tests
```sql
-- In Supabase SQL Editor:
-- 1. Execute qsanctum-security-qa.sql (creates test data and verifies functions)
-- 2. Execute qsanctum-go-nogo-validator.sql (validates results)
```

### Step 2: Run Manual Tests

#### Test 8 & 9: Non-Admin Cannot Delete/Update
1. Create a test user WITHOUT admin role
2. Login as that user
3. Attempt to delete a signature:
   ```sql
   DELETE FROM qsanctum_signatures WHERE id = '<test-uuid>';
   ```
4. **Expected:** Policy violation error ✅
5. Attempt to update a signature:
   ```sql
   UPDATE qsanctum_signatures SET country = 'Test' WHERE id = '<test-uuid>';
   ```
6. **Expected:** Policy violation error ✅

#### Test 10 & 11: Admin Can Delete/Update
1. Ensure admin user has `admin` role in `user_roles` table:
   ```sql
   INSERT INTO user_roles (user_id, role) 
   VALUES ('<admin-uuid>', 'admin');
   ```
2. Login as admin user
3. Delete test signature:
   ```sql
   DELETE FROM qsanctum_signatures WHERE id = '<test-uuid>';
   ```
4. **Expected:** Success (1 row deleted) ✅
5. Update test signature:
   ```sql
   UPDATE qsanctum_signatures SET country = 'Updated' WHERE id = '<test-uuid>';
   ```
6. **Expected:** Success (1 row updated) ✅

---

## Validation Results

### Automated Test Results
*Run `qsanctum-go-nogo-validator.sql` and paste output here:*

```
[Paste validator output here]
```

### Manual Test Results

**Test 8 (Non-Admin DELETE):**
- [ ] Executed
- [ ] Result: _____________________

**Test 9 (Non-Admin UPDATE):**
- [ ] Executed
- [ ] Result: _____________________

**Test 10 (Admin DELETE):**
- [ ] Executed
- [ ] Result: _____________________

**Test 11 (Admin UPDATE):**
- [ ] Executed
- [ ] Result: _____________________

---

## Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| **Developer** | ____________ | ________ | ✅ / ❌ |
| **QA Lead** | ____________ | ________ | ✅ / ❌ |
| **Security Lead** | ____________ | ________ | ✅ / ❌ |

---

## Next Phase

Once all tests pass (🟢 GO status):
- [ ] Mark this checklist as **COMPLETE** ✅
- [ ] Update main Go/No-Go board
- [ ] Proceed to **Phase 1 Step 2: Security Definer View Drop**
- [ ] Archive test data and results

---

**Document Version:** 1.0  
**Template:** QSanctum Security QA  
**Related Files:**
- `docs/testing/qsanctum-security-qa.sql`
- `docs/testing/qsanctum-go-nogo-validator.sql`
