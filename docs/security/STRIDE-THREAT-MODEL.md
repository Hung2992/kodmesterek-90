# 🛡️ STRIDE Threat Model

**Version:** 1.0.0  
**Last Updated:** 2026-02-01  
**Application:** Quantum Platform (SaaS)  
**Status:** Production Threat Analysis

---

## 📋 Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Architecture Overview](#system-architecture-overview)
3. [STRIDE Analysis](#stride-analysis)
   - [Spoofing](#s-spoofing)
   - [Tampering](#t-tampering)
   - [Repudiation](#r-repudiation)
   - [Information Disclosure](#i-information-disclosure)
   - [Denial of Service](#d-denial-of-service)
   - [Elevation of Privilege](#e-elevation-of-privilege)
4. [Risk Matrix](#risk-matrix)
5. [Mitigation Status](#mitigation-status)
6. [Recommendations](#recommendations)

---

## Executive Summary

This document provides a comprehensive STRIDE threat analysis for the Quantum Platform. The analysis covers authentication flows, data storage, edge functions, and third-party integrations.

### Key Findings

| Category | Critical | High | Medium | Low |
|----------|----------|------|--------|-----|
| Spoofing | 0 | 1 | 2 | 1 |
| Tampering | 0 | 1 | 2 | 2 |
| Repudiation | 0 | 0 | 2 | 1 |
| Information Disclosure | 1 | 2 | 3 | 2 |
| Denial of Service | 0 | 1 | 2 | 2 |
| Elevation of Privilege | 0 | 1 | 1 | 1 |

**Overall Risk Level:** 🟡 MEDIUM (with mitigations in place)

---

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Browser    │  │  Mobile App  │  │   API Client │           │
│  │  (React SPA) │  │  (Future)    │  │  (Webhooks)  │           │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘           │
└─────────┼─────────────────┼─────────────────┼───────────────────┘
          │                 │                 │
          ▼                 ▼                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EDGE LAYER (Supabase)                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    Edge Functions                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐ │   │
│  │  │ checkout    │ │ webhooks    │ │ protected-apis      │ │   │
│  │  │ session     │ │ (Stripe/    │ │ (CAPTCHA verify,    │ │   │
│  │  │             │ │  PayPal)    │ │  export, etc.)      │ │   │
│  │  └─────────────┘ └─────────────┘ └─────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATA LAYER (Supabase)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Auth       │  │   Database   │  │   Storage    │           │
│  │  (JWT/OAuth) │  │  (PostgreSQL │  │  (S3-compat) │           │
│  │              │  │   + RLS)     │  │              │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└─────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                  EXTERNAL SERVICES                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Stripe     │  │   PayPal     │  │  Cloudflare  │           │
│  │  (Payments)  │  │  (Payments)  │  │  (Turnstile) │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└─────────────────────────────────────────────────────────────────┘
```

---

## STRIDE Analysis

### S: Spoofing

> **Definition:** Pretending to be someone or something you're not

#### S-1: Session Token Theft

| Property | Value |
|----------|-------|
| **Threat ID** | S-1 |
| **Risk Level** | 🟡 HIGH |
| **Attack Vector** | XSS, network interception, malware |
| **Asset at Risk** | User sessions, account access |

**Description:**  
An attacker obtains a valid JWT token through XSS injection, man-in-the-middle attack, or browser malware, then impersonates the legitimate user.

**Current Mitigations:**
- ✅ HTTPS enforced (Supabase default)
- ✅ JWT tokens with expiration (1 hour default)
- ✅ HttpOnly cookies not used (localStorage) - tradeoff
- ✅ CSP headers (if configured)

**Residual Risk:** 🟡 MEDIUM  
**Recommendation:** Consider implementing token rotation, shorter JWT expiry, or refresh token mechanism.

---

#### S-2: OAuth Provider Spoofing

| Property | Value |
|----------|-------|
| **Threat ID** | S-2 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Phishing, fake OAuth consent screens |
| **Asset at Risk** | User credentials, account takeover |

**Description:**  
Attacker creates fake OAuth login page to steal credentials or trick users into authorizing malicious applications.

**Current Mitigations:**
- ✅ OAuth handled by Supabase (trusted provider)
- ✅ Redirect URI validation
- ✅ State parameter for CSRF protection
- ⚠️ User education not implemented

**Residual Risk:** 🟢 LOW  
**Recommendation:** Add security tips in UI about OAuth safety.

---

#### S-3: API Key Impersonation

| Property | Value |
|----------|-------|
| **Threat ID** | S-3 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Leaked anon key, client-side exposure |
| **Asset at Risk** | Anonymous data access |

**Description:**  
The Supabase anon key is exposed in frontend code. Attacker could use it to make direct API calls, though RLS should limit access.

**Current Mitigations:**
- ✅ RLS policies on all tables
- ✅ Anon key has limited permissions
- ✅ Service role key never exposed to client

**Residual Risk:** 🟢 LOW  
**Recommendation:** RLS is the proper mitigation; anon key exposure is expected behavior.

---

#### S-4: Webhook Source Spoofing

| Property | Value |
|----------|-------|
| **Threat ID** | S-4 |
| **Risk Level** | 🟢 LOW |
| **Attack Vector** | Fake webhook requests |
| **Asset at Risk** | Payment processing, subscription status |

**Description:**  
Attacker sends forged webhook requests to trigger unauthorized actions (e.g., marking payments as complete).

**Current Mitigations:**
- ✅ Stripe webhook signature verification
- ✅ PayPal webhook signature verification
- ✅ Replay attack protection (event ID tracking)
- ✅ Payload hash verification

**Residual Risk:** 🟢 LOW  
**Recommendation:** Current implementation is robust.

---

### T: Tampering

> **Definition:** Modifying data or code without authorization

#### T-1: Direct Database Manipulation

| Property | Value |
|----------|-------|
| **Threat ID** | T-1 |
| **Risk Level** | 🟡 HIGH |
| **Attack Vector** | SQL injection, API manipulation |
| **Asset at Risk** | All user data, financial records |

**Description:**  
Attacker modifies database records by bypassing application layer, either through SQL injection or direct API calls.

**Current Mitigations:**
- ✅ Supabase client prevents SQL injection
- ✅ RLS policies on all tables
- ✅ Service role key not exposed
- ✅ Input validation in edge functions

**Residual Risk:** 🟢 LOW  
**Recommendation:** Continue using parameterized queries; add regular RLS audits.

---

#### T-2: Role Privilege Tampering

| Property | Value |
|----------|-------|
| **Threat ID** | T-2 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Self-role assignment, policy bypass |
| **Asset at Risk** | Admin access, permission system |

**Description:**  
User attempts to modify their own roles in the user_roles table or manipulate role checks.

**Current Mitigations:**
- ✅ Separate user_roles table (not on profiles)
- ✅ RLS prevents self-role assignment
- ✅ SECURITY DEFINER on role functions
- ✅ Role audit log (immutable)
- ✅ has_role function with proper search_path

**Residual Risk:** 🟢 LOW  
**Recommendation:** Current implementation is robust; maintain audit coverage.

---

#### T-3: Storage Object Tampering

| Property | Value |
|----------|-------|
| **Threat ID** | T-3 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Overwriting other users' files |
| **Asset at Risk** | User documents, avatars, exports |

**Description:**  
Attacker attempts to overwrite or delete files belonging to other users.

**Current Mitigations:**
- ✅ Storage RLS policies
- ✅ Folder-based access control (user_id prefix)
- ✅ Private buckets for sensitive data

**Residual Risk:** 🟢 LOW  
**Recommendation:** Ensure pdf-exports bucket is private (see Security Audit).

---

#### T-4: Transaction State Manipulation

| Property | Value |
|----------|-------|
| **Threat ID** | T-4 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Race conditions, double-submission |
| **Asset at Risk** | Financial transactions, subscriptions |

**Description:**  
Attacker exploits race conditions to manipulate transaction states (e.g., double-spending, subscription bypass).

**Current Mitigations:**
- ✅ Idempotency keys in Stripe webhook
- ✅ Event deduplication (processed_stripe_events)
- ✅ Database transactions for atomic operations

**Residual Risk:** 🟢 LOW  
**Recommendation:** Extend idempotency pattern to PayPal webhooks.

---

### R: Repudiation

> **Definition:** Denying having performed an action

#### R-1: Denied Financial Transactions

| Property | Value |
|----------|-------|
| **Threat ID** | R-1 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Claiming unauthorized purchases |
| **Asset at Risk** | Revenue, dispute costs |

**Description:**  
User claims they did not authorize a purchase and requests chargeback.

**Current Mitigations:**
- ✅ Stripe/PayPal transaction records
- ✅ Invoice records in database
- ✅ User ID linked to all transactions
- ⚠️ IP address logging partial

**Residual Risk:** 🟡 MEDIUM  
**Recommendation:** Add IP address and user agent to transaction metadata.

---

#### R-2: Denied Role Changes

| Property | Value |
|----------|-------|
| **Threat ID** | R-2 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Claiming admin did not grant/revoke role |
| **Asset at Risk** | Access control integrity, legal liability |

**Description:**  
Admin denies granting elevated access to a user, or user claims role was improperly revoked.

**Current Mitigations:**
- ✅ role_audit_log with immutable records
- ✅ Actor and target snapshots
- ✅ Timestamp and action type recorded
- ✅ Reasoning field for context

**Residual Risk:** 🟢 LOW  
**Recommendation:** Current implementation exceeds compliance requirements.

---

#### R-3: Denied Data Modifications

| Property | Value |
|----------|-------|
| **Threat ID** | R-3 |
| **Risk Level** | 🟢 LOW |
| **Attack Vector** | Claiming data was modified without consent |
| **Asset at Risk** | Data integrity, legal disputes |

**Description:**  
User claims their data was modified or deleted without their action.

**Current Mitigations:**
- ✅ audit_logs table for critical operations
- ✅ user_id linked to all records
- ⚠️ Not all tables have update triggers

**Residual Risk:** 🟡 MEDIUM  
**Recommendation:** Add change-tracking triggers to sensitive tables.

---

### I: Information Disclosure

> **Definition:** Exposing information to unauthorized parties

#### I-1: PII Exposure in Logs

| Property | Value |
|----------|-------|
| **Threat ID** | I-1 |
| **Risk Level** | 🔴 CRITICAL |
| **Attack Vector** | Log access, log aggregation leaks |
| **Asset at Risk** | Email addresses, names, transaction data |

**Description:**  
Sensitive PII is logged in edge function logs or database logs, accessible to developers or leaked via log aggregators.

**Current Mitigations:**
- ✅ Structured logging with redaction (EDGE-FUNCTION-SECURITY-PATTERNS)
- ⚠️ Legacy functions may log emails
- ⚠️ Supabase dashboard logs accessible to project admins

**Residual Risk:** 🟡 HIGH  
**Recommendation:** Audit all edge functions for PII logging; implement log retention policy.

---

#### I-2: Database Enumeration

| Property | Value |
|----------|-------|
| **Threat ID** | I-2 |
| **Risk Level** | 🟡 HIGH |
| **Attack Vector** | Timing attacks, error messages |
| **Asset at Risk** | User existence, email enumeration |

**Description:**  
Attacker can determine if an email is registered by observing different responses for login/signup.

**Current Mitigations:**
- ⚠️ Supabase default behavior reveals user existence
- ✅ Generic error messages in frontend

**Residual Risk:** 🟡 MEDIUM  
**Recommendation:** Configure Supabase to not reveal user existence; use consistent response times.

---

#### I-3: Cross-User Data Leakage

| Property | Value |
|----------|-------|
| **Threat ID** | I-3 |
| **Risk Level** | 🟡 HIGH |
| **Attack Vector** | RLS policy bugs, JOIN leaks |
| **Asset at Risk** | Other users' personal data |

**Description:**  
Bug in RLS policy allows user to access another user's data.

**Current Mitigations:**
- ✅ RLS on all tables
- ✅ has_role uses SECURITY DEFINER
- ✅ RLS stress tests documented
- ✅ Security audit pipeline

**Residual Risk:** 🟢 LOW  
**Recommendation:** Run RLS stress tests quarterly; add automated RLS regression tests.

---

#### I-4: Storage URL Guessing

| Property | Value |
|----------|-------|
| **Threat ID** | I-4 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Predictable storage URLs |
| **Asset at Risk** | Private documents, exports |

**Description:**  
Attacker guesses or enumerates storage URLs to access private files.

**Current Mitigations:**
- ✅ Private bucket configuration
- ✅ Signed URLs for access
- ⚠️ pdf-exports may be public (see audit)

**Residual Risk:** 🟡 MEDIUM  
**Recommendation:** Migrate pdf-exports to private bucket with signed URLs.

---

#### I-5: Error Message Leakage

| Property | Value |
|----------|-------|
| **Threat ID** | I-5 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Verbose error messages |
| **Asset at Risk** | System internals, database structure |

**Description:**  
Detailed error messages reveal database schema, file paths, or internal logic.

**Current Mitigations:**
- ✅ Generic error messages in production
- ✅ Error code pattern (not details)
- ⚠️ Some edge functions may leak stack traces

**Residual Risk:** 🟢 LOW  
**Recommendation:** Ensure all edge functions use sanitized error responses.

---

#### I-6: Sensitive Data in URL Parameters

| Property | Value |
|----------|-------|
| **Threat ID** | I-6 |
| **Risk Level** | 🟢 LOW |
| **Attack Vector** | URL history, referrer leakage |
| **Asset at Risk** | Session tokens, user IDs |

**Description:**  
Sensitive data passed in URL parameters can be logged by intermediaries or leaked via Referer header.

**Current Mitigations:**
- ✅ Tokens passed in headers, not URLs
- ✅ OAuth tokens in hash fragments
- ⚠️ returnUrl parameter could leak intended destination

**Residual Risk:** 🟢 LOW  
**Recommendation:** Current implementation is acceptable.

---

### D: Denial of Service

> **Definition:** Preventing legitimate users from accessing the system

#### D-1: API Rate Limiting Bypass

| Property | Value |
|----------|-------|
| **Threat ID** | D-1 |
| **Risk Level** | 🟡 HIGH |
| **Attack Vector** | Distributed requests, IP rotation |
| **Asset at Risk** | Service availability, compute costs |

**Description:**  
Attacker floods edge functions with requests, causing timeouts or excessive billing.

**Current Mitigations:**
- ✅ Supabase edge function limits (100 concurrent)
- ⚠️ Per-function rate limiting not consistent
- ✅ Cloudflare protection (if enabled)

**Residual Risk:** 🟡 MEDIUM  
**Recommendation:** Implement consistent rate limiting across all edge functions.

---

#### D-2: Database Resource Exhaustion

| Property | Value |
|----------|-------|
| **Threat ID** | D-2 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Complex queries, connection flooding |
| **Asset at Risk** | Database availability |

**Description:**  
Attacker sends queries that consume excessive database resources.

**Current Mitigations:**
- ✅ Supabase connection pooling
- ✅ Query timeouts (default)
- ⚠️ No query complexity limits

**Residual Risk:** 🟡 MEDIUM  
**Recommendation:** Monitor slow query logs; add query complexity limits if needed.

---

#### D-3: Storage Quota Exhaustion

| Property | Value |
|----------|-------|
| **Threat ID** | D-3 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Uploading large/many files |
| **Asset at Risk** | Storage availability, costs |

**Description:**  
Attacker uploads excessive files to exhaust storage quota.

**Current Mitigations:**
- ✅ Storage bucket limits
- ✅ File size limits in policies
- ⚠️ Per-user quota not enforced

**Residual Risk:** 🟡 MEDIUM  
**Recommendation:** Implement per-user storage quotas.

---

#### D-4: Authentication Flooding

| Property | Value |
|----------|-------|
| **Threat ID** | D-4 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Signup/login flooding |
| **Asset at Risk** | Auth service, email service |

**Description:**  
Attacker creates many signup requests, consuming resources and potentially triggering spam complaints.

**Current Mitigations:**
- ✅ Turnstile CAPTCHA on signup
- ✅ Fail-closed CAPTCHA in production
- ✅ Supabase auth rate limits

**Residual Risk:** 🟢 LOW  
**Recommendation:** Current implementation is robust.

---

### E: Elevation of Privilege

> **Definition:** Gaining capabilities beyond what's authorized

#### E-1: Horizontal Privilege Escalation

| Property | Value |
|----------|-------|
| **Threat ID** | E-1 |
| **Risk Level** | 🟡 HIGH |
| **Attack Vector** | IDOR, manipulating user_id parameters |
| **Asset at Risk** | Other users' data and actions |

**Description:**  
User accesses or modifies another user's resources by manipulating identifiers.

**Current Mitigations:**
- ✅ RLS enforces auth.uid() checks
- ✅ No user_id in URL parameters
- ✅ Backend validates ownership

**Residual Risk:** 🟢 LOW  
**Recommendation:** Continue enforcing ownership at RLS level.

---

#### E-2: Vertical Privilege Escalation

| Property | Value |
|----------|-------|
| **Threat ID** | E-2 |
| **Risk Level** | 🟡 MEDIUM |
| **Attack Vector** | Role manipulation, admin function access |
| **Asset at Risk** | Admin capabilities, system control |

**Description:**  
Regular user gains admin privileges through role manipulation or accessing admin-only functions.

**Current Mitigations:**
- ✅ Separate user_roles table with RLS
- ✅ SECURITY DEFINER functions for role checks
- ✅ AuthGuard with role verification
- ✅ Admin routes protected

**Residual Risk:** 🟢 LOW  
**Recommendation:** Add permission-based access (has_permission) for granular control.

---

#### E-3: Service Role Key Exposure

| Property | Value |
|----------|-------|
| **Threat ID** | E-3 |
| **Risk Level** | 🟢 LOW |
| **Attack Vector** | Leaked secrets, source code exposure |
| **Asset at Risk** | Full database access |

**Description:**  
Service role key is exposed, granting full access to the database.

**Current Mitigations:**
- ✅ Service role key in environment variables only
- ✅ Not exposed to client
- ✅ Used only in edge functions
- ⚠️ GitHub secrets if using CI/CD

**Residual Risk:** 🟢 LOW  
**Recommendation:** Rotate service role key periodically; use secret scanning.

---

## Risk Matrix

```
                    IMPACT
                Low   Medium   High   Critical
           ┌────────┬────────┬────────┬────────┐
    High   │        │  D-1   │  I-1   │        │
           ├────────┼────────┼────────┼────────┤
LIKELIHOOD │  S-2   │  T-2   │  I-2   │        │
    Medium │  S-3   │  T-3   │  I-3   │        │
           │  R-3   │  D-2   │  E-2   │        │
           ├────────┼────────┼────────┼────────┤
    Low    │  S-4   │  R-1   │  S-1   │        │
           │  I-6   │  I-4   │  T-1   │        │
           │  E-3   │  I-5   │  E-1   │        │
           │        │  D-3   │        │        │
           │        │  D-4   │        │        │
           └────────┴────────┴────────┴────────┘
```

---

## Mitigation Status

| Threat | Status | Priority | Assigned To |
|--------|--------|----------|-------------|
| S-1 | 🟡 Partial | Medium | Security Team |
| S-2 | ✅ Complete | Low | - |
| S-3 | ✅ Complete | Low | - |
| S-4 | ✅ Complete | Low | - |
| T-1 | ✅ Complete | Low | - |
| T-2 | ✅ Complete | Low | - |
| T-3 | 🟡 Partial | Medium | DevOps |
| T-4 | ✅ Complete | Low | - |
| R-1 | 🟡 Partial | Medium | Backend |
| R-2 | ✅ Complete | Low | - |
| R-3 | 🟡 Partial | Medium | Backend |
| I-1 | ⚠️ Needs Work | High | Security Team |
| I-2 | 🟡 Partial | Medium | Security Team |
| I-3 | ✅ Complete | Low | - |
| I-4 | 🟡 Partial | Medium | DevOps |
| I-5 | ✅ Complete | Low | - |
| I-6 | ✅ Complete | Low | - |
| D-1 | 🟡 Partial | High | Backend |
| D-2 | 🟡 Partial | Medium | DBA |
| D-3 | 🟡 Partial | Medium | Backend |
| D-4 | ✅ Complete | Low | - |
| E-1 | ✅ Complete | Low | - |
| E-2 | ✅ Complete | Low | - |
| E-3 | ✅ Complete | Low | - |

---

## Recommendations

### Immediate (Sprint 1)

1. **I-1: PII Logging Audit**
   - Review all edge functions for PII in logs
   - Implement structured logging with redaction
   - Set log retention policy

2. **D-1: Consistent Rate Limiting**
   - Implement rate limiting pattern from EDGE-FUNCTION-SECURITY-PATTERNS
   - Apply to all public-facing functions

3. **T-3/I-4: Storage Security**
   - Migrate pdf-exports to private bucket
   - Implement signed URL generation

### Short-term (Sprint 2-3)

4. **R-1: Transaction Audit Enhancement**
   - Add IP address and user agent to transaction metadata
   - Create transaction audit views

5. **R-3: Change Tracking**
   - Add update triggers to sensitive tables
   - Implement soft-delete where appropriate

6. **I-2: User Enumeration**
   - Configure Supabase to use consistent responses
   - Add artificial delay to auth responses

### Long-term (Quarterly)

7. **RLS Regression Testing**
   - Automate RLS stress tests
   - Run quarterly security audits

8. **Permission Model Enhancement**
   - Implement has_permission for granular control
   - Create permission audit dashboard

---

## Appendix: Threat Categories

| Category | Description | Example |
|----------|-------------|---------|
| **S**poofing | Pretending to be something/someone else | Fake login page, stolen session |
| **T**ampering | Modifying data or code | SQL injection, role manipulation |
| **R**epudiation | Denying an action occurred | Claiming unauthorized purchase |
| **I**nformation Disclosure | Exposing data to unauthorized parties | PII in logs, cross-user data |
| **D**enial of Service | Preventing legitimate access | API flooding, resource exhaustion |
| **E**levation of Privilege | Gaining unauthorized capabilities | Admin access, cross-user actions |

---

## 🔗 Related Documents

- [Edge Function Security Patterns](./EDGE-FUNCTION-SECURITY-PATTERNS.md)
- [RLS Stress-Test Playbook](./RLS-STRESS-TEST-PLAYBOOK.md)
- [Security Audit Report](./SECURITY-AUDIT-REPORT.md)
- [Auth RLS Audit Report](./auth-rls-audit-report.md)

---

**Document Owner:** Security Team  
**Review Frequency:** Quarterly  
**Next Review:** Q2 2026
