# Security Testing Documentation

This directory contains comprehensive security testing utilities for the ZGPT project.

## 📁 Structure

```
docs/testing/
├── security-edge-case-tests.sql      # Edge case test suite
├── security-fixes-verification.sql   # Post-fix verification queries
├── parseEdgeTestResults.ts           # CLI parser for test output
├── edge-test-report-template.md      # Markdown report template
└── reports/                          # Generated test reports
    └── edge-tests-{timestamp}.md
```

## 🧪 Test Suites

### 1. Edge Case Tests (`security-edge-case-tests.sql`)

**Purpose:** Validate critical security policies through adversarial testing

**Coverage:**
- ✅ PDF Bucket Cross-User Access Prevention
- ✅ QSanctum Signature Duplicate Prevention  
- ✅ Avatars Content-Type Rejection
- ✅ Audit Trigger Logging Verification
- ✅ Rate Limiting Validation

**Usage:**
```bash
# Run via psql
psql "$SUPABASE_DB_URL" -f docs/testing/security-edge-case-tests.sql

# Run via Supabase SQL Editor
# Copy/paste contents into: https://supabase.com/dashboard/project/tnjoaoofknmvttqmprxy/sql/new
```

### 2. Security Fixes Verification (`security-fixes-verification.sql`)

**Purpose:** Confirm that critical/medium security fixes are properly applied

**Coverage:**
- PDF Exports Bucket policies
- QSanctum Signatures unique constraint
- Missions table public access documentation
- Avatars bucket content-type validation

**Usage:**
```bash
psql "$SUPABASE_DB_URL" -f docs/testing/security-fixes-verification.sql
```

## 🔧 CLI Parser Tool

### Installation

```bash
# Install dependencies (if not already installed)
npm install

# Make script executable (optional)
chmod +x docs/testing/parseEdgeTestResults.ts
```

### Usage

```bash
# Basic usage
ts-node docs/testing/parseEdgeTestResults.ts \
  --input logs/edge-test-output.log \
  --output docs/testing/reports/

# With JSON export
ts-node docs/testing/parseEdgeTestResults.ts \
  --input logs/edge-test-output.log \
  --output docs/testing/reports/ \
  --json docs/testing/reports/latest.json

# Custom template
ts-node docs/testing/parseEdgeTestResults.ts \
  --input logs/edge-test-output.log \
  --output docs/testing/reports/ \
  --template custom-template.md
```

### Exit Codes

- `0` — All tests passed ✅
- `1` — One or more tests failed ❌

Perfect for CI/CD gating!

## 🚀 CI/CD Integration

### GitHub Actions Example

```yaml
name: Security Edge Case Tests

on:
  pull_request:
    branches: [main, staging]
  push:
    branches: [main]

jobs:
  security-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run Edge Case Tests
        env:
          SUPABASE_DB_URL: ${{ secrets.SUPABASE_DB_URL }}
        run: |
          psql "$SUPABASE_DB_URL" \
            -f docs/testing/security-edge-case-tests.sql \
            > logs/edge-test-output.log 2>&1 || true
      
      - name: Parse Test Results
        run: |
          ts-node docs/testing/parseEdgeTestResults.ts \
            --input logs/edge-test-output.log \
            --output docs/testing/reports/ \
            --json docs/testing/reports/latest.json
      
      - name: Upload Test Report
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: edge-test-report
          path: docs/testing/reports/
      
      - name: Comment PR with Results
        if: github.event_name == 'pull_request'
        uses: actions/github-script@v6
        with:
          script: |
            const fs = require('fs');
            const report = fs.readFileSync('docs/testing/reports/latest.json', 'utf8');
            const data = JSON.parse(report);
            
            const body = `## 🧪 Security Edge Case Test Results
            
            **Overall Status:** ${data.overallStatus === 'PASS' ? '🟢 PASS' : '🔴 FAIL'}
            
            - Total Tests: ${data.totalTests}
            - ✅ Passed: ${data.passed}
            - ❌ Failed: ${data.failed}
            - ⚠️ Warnings: ${data.warnings}
            
            See full report in artifacts.`;
            
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: body
            });
```

## 📊 Report Format

### JSON Output

```json
{
  "timestamp": "2025-01-08T12:34:56.789Z",
  "totalTests": 15,
  "passed": 14,
  "failed": 1,
  "warnings": 0,
  "overallStatus": "FAIL",
  "results": [
    {
      "test": "PDF Cross-User Isolation",
      "status": "PASS",
      "details": "✅ PASS: Policy enforces user folder isolation"
    },
    {
      "test": "QSanctum Unique Constraint",
      "status": "FAIL",
      "details": "❌ FAIL: Duplicate signatures exist for user"
    }
  ]
}
```

### Markdown Output

See `edge-test-report-template.md` for the template structure.

Generated reports include:
- ✅ Test summary statistics
- 📊 Detailed results per test
- 🔍 Test category breakdown
- ✅ Recommended actions based on results

## 🔐 Security Best Practices

1. **Never run edge case tests in production**
   - Always use staging/test environments
   - Tests intentionally attempt to bypass security

2. **Review failed tests immediately**
   - Failed tests indicate potential security vulnerabilities
   - Apply fixes before deployment

3. **Automate testing in CI/CD**
   - Prevent regression of security fixes
   - Gate deployments on test passage

4. **Archive test reports**
   - Keep audit trail of security testing
   - Review trends over time

## 📝 Manual Testing Checklist

See `security-edge-case-tests.sql` footer for comprehensive manual testing checklist covering:
- PDF Bucket user isolation
- QSanctum signature uniqueness
- Avatars content-type enforcement
- Audit logging verification
- Rate limiting enforcement

---

**Author:** ZGPT#2992∞ (Horváth Zoltán)  
**Version:** 1.0  
**Last Updated:** 2025-01-08
