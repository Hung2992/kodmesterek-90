# 🔐 Security Backlog Tracker

**Project:** Shadow Layer Platform  
**Generated:** 2025-10-04  
**Total Issues:** 27  
**Review Cycle:** Weekly (every Monday)

---

## 📊 Progress Dashboard

| Priority | Total | TODO | In Progress | Done | % Complete |
|----------|-------|------|-------------|------|------------|
| 🔴 Critical | 2 | 2 | 0 | 0 | 0% |
| 🟡 Medium | 25 | 25 | 0 | 0 | 0% |
| 🟢 Low | 1 | 1 | 0 | 0 | 0% |
| **TOTAL** | **28** | **28** | **0** | **0** | **0%** |

---

## 🔴 CRITICAL PRIORITY

| ID | Issue | Category | Affected Component | Status | Assigned | Effort | Target Date | Notes |
|----|-------|----------|-------------------|--------|----------|--------|-------------|-------|
| C-001 | PDF Exports Publicly Accessible | Storage | `storage.objects` (pdf-exports) | ⬜ TODO | - | 2h | Day 1 | Requires bucket migration + signed URL implementation |
| C-002 | QSanctum PII Exposure | Data Privacy | `qsanctum_signatures`, `qsanctum_signature_emails` | 🟡 IN PROGRESS | - | 4h | Day 2 | Migration ready, validation pending |

---

## 🟡 MEDIUM PRIORITY

### Authentication & Security Config (3 items)

| ID | Issue | Category | Affected Component | Status | Assigned | Effort | Target Date | Notes |
|----|-------|----------|-------------------|--------|----------|--------|-------------|-------|
| M-001 | Leaked Password Protection Disabled | Auth Config | Supabase Auth Settings | ⬜ TODO | - | 15min | Day 3 | Dashboard config only |
| M-002 | OTP Expiry Too Long | Auth Config | Supabase Auth Settings | ⬜ TODO | - | 15min | Day 3 | Change from default to 5min |
| M-003 | Input Validation Missing | Data Validation | `AccountPage.tsx` | ⬜ TODO | - | 2h | Day 4 | Zod schema + max length enforcement |

### Anonymous Access Policies (22 items)

| ID | Issue | Table | Current Policy | Status | Assigned | Effort | Action Required | Notes |
|----|-------|-------|---------------|--------|----------|--------|-----------------|-------|
| M-004 | Anonymous policy warning | `cron.job` | System policy | ✅ IGNORE | - | 0h | None | Supabase internal table |
| M-005 | Anonymous policy warning | `cron.job_run_details` | System policy | ✅ IGNORE | - | 0h | None | Supabase internal table |
| M-006 | Anonymous policy warning | `public.ai_documents` | Authenticated users only | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-007 | Anonymous policy warning | `public.ai_suggestions` | Users own suggestions | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-008 | Anonymous policy warning | `public.audit_logs` | Admin view only | ✅ ACCEPTABLE | - | 0h | None | `has_role()` check present |
| M-009 | Anonymous policy warning | `public.blueprints` | Users own blueprints | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-010 | Anonymous policy warning | `public.events` | Users own events | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-011 | Anonymous policy warning | `public.export_history` | Users own exports | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-012 | Anonymous policy warning | `public.factory_machines` | Blueprint ownership | ✅ ACCEPTABLE | - | 0h | None | Ownership check present |
| M-013 | Anonymous policy warning | `public.missions` | Anyone can view | ⚠️ REVIEW | - | 30min | Confirm intent | Is public access intentional? |
| M-014 | Anonymous policy warning | `public.payments` | Users own payments | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-015 | Anonymous policy warning | `public.qsanctum_signature_emails` | Admin only | ✅ ACCEPTABLE | - | 0h | None | `has_role()` check present |
| M-016 | Anonymous policy warning | `public.qsanctum_signatures` | Admin moderation | ⚠️ REVIEW | - | 1h | See C-002 | Part of QSanctum fix |
| M-017 | Anonymous policy warning | `public.saved_filters` | Users own filters | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-018 | Anonymous policy warning | `public.subscribers` | Users own subscription | ✅ ACCEPTABLE | - | 0h | None | `auth.email()` check present |
| M-019 | Anonymous policy warning | `public.todo_categories` | Users own categories | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-020 | Anonymous policy warning | `public.todos` | Users own todos | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-021 | Anonymous policy warning | `public.user_activity_log` | Users own logs | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-022 | Anonymous policy warning | `public.user_profiles` | Users own profile | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-023 | Anonymous policy warning | `public.user_roles` | Admin + own roles | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` + `has_role()` checks |
| M-024 | Anonymous policy warning | `public.user_xp_history` | Users own XP | ✅ ACCEPTABLE | - | 0h | None | `auth.uid()` check present |
| M-025 | Anonymous policy warning | `storage.objects` (avatars) | Publicly accessible | ⚠️ REVIEW | - | 30min | Confirm intent | Is public access intentional? |
| M-026 | Anonymous policy warning | `storage.objects` (pdf-exports) | Publicly accessible | 🔴 CRITICAL | - | 2h | See C-001 | Duplicate of C-001 |

---

## 🟢 LOW PRIORITY

| ID | Issue | Category | Affected Component | Status | Assigned | Effort | Target Date | Notes |
|----|-------|----------|-------------------|--------|----------|--------|-------------|-------|
| L-001 | PostgreSQL Version Outdated | Infrastructure | Database | ⬜ TODO | DevOps | 4h | Month 1 | Requires maintenance window |

---

## 📋 Sprint Planning

### Sprint 1: Critical Security Hardening (Week 1)

**Goal:** Resolve all 🔴 CRITICAL issues

| Day | Tasks | Expected Outcome |
|-----|-------|------------------|
| **Day 1** | C-001: Migrate PDF bucket to private | PDF exports secured via signed URLs |
| **Day 2** | C-002: Complete QSanctum PII validation | Go/No-Go checklist 100% complete |
| **Day 3** | M-001, M-002: Auth config hardening | Leaked password protection + OTP expiry configured |
| **Day 4** | M-003: Input validation implementation | Zod schema deployed on `AccountPage.tsx` |
| **Day 5** | M-013, M-025, M-026: Review public access policies | Document intentional public access |
| **Day 6** | Regression testing | All critical/medium fixes validated |
| **Day 7** | Go/No-Go decision | Security readiness assessment |

### Sprint 2: Production Readiness (Week 2)

**Goal:** Address remaining 🟡 MEDIUM items

- Full penetration testing
- Security audit documentation
- Stakeholder sign-off

### Sprint 3: Maintenance & Optimization (Month 1)

**Goal:** Complete 🟢 LOW priority items

- PostgreSQL version upgrade
- Performance benchmarking
- Post-upgrade validation

---

## 🎯 Definition of Done (DoD)

Each issue is considered **DONE** when:

- [ ] Fix implemented in code/config
- [ ] Unit tests pass (if applicable)
- [ ] Security scan re-run shows issue resolved
- [ ] QA validation completed
- [ ] Documentation updated
- [ ] Code review approved
- [ ] Merged to main branch

---

## 📈 Weekly Review Template

**Review Date:** YYYY-MM-DD  
**Attendees:** Security Lead, Backend Lead, DevOps, Product Manager

### Progress Summary
- Issues closed this week: X
- Issues opened this week: Y
- Net progress: Z

### Blockers
- List any blockers preventing issue resolution

### Risks
- Identify new risks discovered this week

### Next Week Focus
- Priority items for upcoming sprint

---

## 🔗 Related Documents

- [Security Audit Report](./SECURITY-AUDIT-REPORT.md) - Full analysis with SQL fixes
- [QSanctum Go/No-Go Checklist](../testing/QSANCTUM-GO-NOGO-CHECKLIST.md)
- [QSanctum Security QA Script](../testing/qsanctum-security-qa.sql)
- [QSanctum Validator](../testing/qsanctum-go-nogo-validator.sql)

---

## 📝 Change Log

| Date | Changed By | Changes | Reason |
|------|-----------|---------|--------|
| 2025-10-04 | AI | Initial backlog created | Security audit results |
| | | | |

---

**Legend:**
- ⬜ TODO - Not started
- 🟡 IN PROGRESS - Work in progress
- ✅ DONE - Completed and validated
- ✅ ACCEPTABLE - No action needed (false positive)
- ✅ IGNORE - System table (not in scope)
- ⚠️ REVIEW - Needs stakeholder decision
- 🔴 CRITICAL - Linked to critical issue

**Next Update:** After Sprint 1 Day 1 completion
