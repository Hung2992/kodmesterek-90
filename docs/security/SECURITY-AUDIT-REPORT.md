# 🔐 Security Audit Report - Prioritized Action List

**Generated:** 2025-10-04  
**Total Issues:** 25  
**Source:** Supabase Security Linter

---

## 🔴 CRITICAL PRIORITY (Immediate Action Required)

### 1. **PDF Exports Publicly Accessible** 
**Risk Level:** 🔴 CRITICAL  
**Impact:** Unauthorized access to potentially sensitive PDF documents

**Current State:**
- `storage.objects` bucket `pdf-exports` is publicly accessible
- Policy: "PDF exports are publicly accessible"

**Recommended Fix:**
```sql
-- Remove public access policy
DROP POLICY IF EXISTS "PDF exports are publicly accessible" ON storage.objects;

-- Create restricted policy with signed URLs
CREATE POLICY "Users can view their own PDF exports via signed URL"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'pdf-exports' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Update bucket to private
UPDATE storage.buckets 
SET public = false 
WHERE id = 'pdf-exports';
```

**Action:** Phase 1 Step 4 - Private Bucket Migration

---

### 2. **QSanctum PII Exposure (Partially Mitigated)**
**Risk Level:** 🔴 CRITICAL → 🟡 MEDIUM (after migration)  
**Impact:** Email addresses exposed in audit logs, no rate limiting

**Current State:**
- Migration prepared but not yet validated
- Audit triggers created
- Rate limiting functions deployed

**Recommended Fix:**
✅ Already prepared - Execute migration + run QA tests

**Action:** Phase 1 Step 1 - Complete QSanctum Go/No-Go validation

---

## 🟡 MEDIUM PRIORITY (Address Before Production)

### 3. **Leaked Password Protection Disabled**
**Risk Level:** 🟡 MEDIUM  
**Impact:** Users can set passwords that appear in known breach databases

**Recommended Fix:**
1. Navigate to Supabase Dashboard → Authentication → Settings
2. Enable "Leaked Password Protection"
3. Test with known leaked password (e.g., "Password123")

**Documentation:** https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection

---

### 4. **OTP Expiry Too Long**
**Risk Level:** 🟡 MEDIUM  
**Impact:** Extended window for OTP compromise

**Current State:** Default expiry exceeds recommended threshold

**Recommended Fix:**
```sql
-- Update auth config (in Supabase Dashboard or via SQL)
ALTER ROLE authenticator 
SET app.settings.jwt_exp = 3600; -- 1 hour instead of default

-- For OTP specifically:
UPDATE auth.config 
SET otp_expiry = 300 -- 5 minutes
WHERE id = 'default';
```

**Documentation:** https://supabase.com/docs/guides/platform/going-into-prod#security

---

### 5. **Anonymous Access Policies (22 tables affected)**
**Risk Level:** 🟡 MEDIUM  
**Impact:** Policies apply to `anon` role, potentially allowing unauthenticated access

**Affected Tables:**
- `public.ai_documents` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.ai_suggestions` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.audit_logs` - ✅ **ACCEPTABLE** (admin-only via has_role)
- `public.blueprints` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.events` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.export_history` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.factory_machines` - ✅ **ACCEPTABLE** (blueprint ownership check)
- `public.missions` - ⚠️ **REVIEW NEEDED** (intentionally public?)
- `public.payments` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.qsanctum_signature_emails` - ✅ **ACCEPTABLE** (admin-only)
- `public.qsanctum_signatures` - ⚠️ **NEEDS FIX** (see QSanctum section)
- `public.saved_filters` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.subscribers` - ✅ **ACCEPTABLE** (auth.email() check present)
- `public.todo_categories` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.todos` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.user_activity_log` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.user_profiles` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `public.user_roles` - ✅ **ACCEPTABLE** (auth.uid() + has_role checks)
- `public.user_xp_history` - ✅ **ACCEPTABLE** (auth.uid() check present)
- `storage.objects` (avatars) - ⚠️ **REVIEW NEEDED** (intentionally public?)
- `storage.objects` (pdf-exports) - 🔴 **CRITICAL** (see #1 above)
- `cron.job` - ℹ️ **SYSTEM TABLE** (Supabase internal, ignore)
- `cron.job_run_details` - ℹ️ **SYSTEM TABLE** (Supabase internal, ignore)

**Analysis:**
Most policies correctly use `auth.uid()` which requires authentication. The linter flags them because they're applied to the `anon` role, but the policies themselves prevent anonymous access via runtime checks.

**Recommended Fix (for review-needed items):**

```sql
-- For missions table - if this should be public, add comment for clarity:
COMMENT ON POLICY "Anyone can view active missions" ON public.missions IS 
'Intentionally public - missions are visible to all users including anonymous';

-- If missions should be authenticated-only:
DROP POLICY "Anyone can view active missions" ON public.missions;
CREATE POLICY "Authenticated users can view active missions" 
ON public.missions FOR SELECT
TO authenticated
USING (is_active = true);
```

---

## 🟢 LOW PRIORITY (Maintenance & Optimization)

### 6. **PostgreSQL Version Outdated**
**Risk Level:** 🟢 LOW  
**Impact:** Missing security patches and performance improvements

**Recommended Fix:**
1. Review current version vs. latest stable
2. Schedule maintenance window
3. Follow upgrade guide: https://supabase.com/docs/guides/platform/upgrading

**Notes:** 
- Test in staging first
- Review breaking changes
- Coordinate with team for downtime window

---

## 📊 Summary Statistics

| Priority | Count | Action Required |
|----------|-------|----------------|
| 🔴 Critical | 2 | Immediate |
| 🟡 Medium | 3 + 22 warnings | Before production |
| 🟢 Low | 1 | Maintenance cycle |

---

## 🚦 Go/No-Go Decision Matrix

| Status | Criteria | Current State |
|--------|----------|---------------|
| 🔴 **NO-GO** | Critical issues unresolved | ✅ Migration prepared, validation pending |
| 🟡 **CONDITIONAL GO** | Medium issues documented | ⏳ OTP/Password settings configurable post-deploy |
| 🟢 **GO FOR STAGING** | Low priority tracked | ✅ PostgreSQL upgrade scheduled separately |

---

## 📋 Action Plan (Prioritized)

### Sprint 1: Critical Security Hardening
- [ ] **Day 1:** Complete QSanctum PII validation (run Go/No-Go tests)
- [ ] **Day 2:** Migrate PDF bucket to private + signed URLs
- [ ] **Day 3:** Regression testing for both changes

### Sprint 2: Production Readiness
- [ ] **Week 1:** Enable leaked password protection
- [ ] **Week 1:** Configure OTP expiry to 5 minutes
- [ ] **Week 1:** Review missions/avatars public access intent
- [ ] **Week 2:** Full security audit with penetration testing

### Sprint 3: Maintenance & Optimization
- [ ] **Month 1:** Schedule PostgreSQL upgrade
- [ ] **Month 1:** Performance benchmarking post-upgrade

---

## 🔗 Related Documentation

- [QSanctum Go/No-Go Checklist](./testing/QSANCTUM-GO-NOGO-CHECKLIST.md)
- [QSanctum Security QA Script](./testing/qsanctum-security-qa.sql)
- [QSanctum Validator](./testing/qsanctum-go-nogo-validator.sql)
- [Supabase Production Checklist](https://supabase.com/docs/guides/platform/going-into-prod)

---

**Next Review:** After Phase 1 completion  
**Owner:** Security Team  
**Stakeholders:** Backend, DevOps, Product
