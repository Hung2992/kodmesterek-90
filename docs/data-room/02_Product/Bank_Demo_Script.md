# Kvantom-Zoo Finance | Bank Demo Script

**Duration:** 5-7 minutes  
**Audience:** Bank executives, compliance officers, technology leads  
**Purpose:** Demonstrate AI risk detection with governance & audit capabilities

---

## 🎬 Demo Flow Overview

```
Dashboard → Transaction → Explainability → Approval → Action → Incident → Audit
   (30s)      (45s)          (60s)         (60s)     (30s)    (60s)     (45s)
```

---

## Scene 1: Executive Dashboard (30 seconds)

### Narration
> "This is the Kvantom-Zoo real-time command center. Bank executives see transaction exposure, liquidity forecasts, and AI-detected anomalies at a glance."

### UI Elements
| Element | Value |
|---------|-------|
| Total Daily Volume | €12.4M |
| Active Transactions | 1,247 |
| Risk Alerts | 3 (High: 1, Medium: 2) |
| 90-Day Liquidity Forecast | €45.2M |

### Key Message
> "Everything a CFO or Risk Officer needs, in real-time."

---

## Scene 2: Transaction Analysis (45 seconds)

### Narration
> "Let's drill into a flagged transaction. The AI has scored this as high-risk."

### Transaction Details
```
Transaction ID: TX-2024-0892
Amount: €45,000
Sender: Corporate Account #7821
Recipient: New International Entity
Timestamp: 03:42 AM CET
```

### AI Assessment
| Metric | Value |
|--------|-------|
| Risk Score | 0.92 / 1.00 🔴 |
| AI Confidence | 94% |
| Category | Potential Fraud |

### Key Message
> "The AI doesn't just flag — it provides a confidence score and category."

---

## Scene 3: Explainability Panel (60 seconds)

### Narration
> "Here's where we solve the GDPR Article 22 problem. The AI explains WHY it flagged this transaction."

### Explanation Factors
1. **Amount Anomaly** (+340% vs. historical average)
2. **New Recipient** (First transaction to this country)
3. **Time Anomaly** (Outside normal business hours)
4. **Velocity** (3rd large transaction in 24 hours)

### Visual
```
┌─────────────────────────────────────────┐
│  🧠 AI Explainability Report            │
├─────────────────────────────────────────┤
│  Factor              │ Impact   │ Score │
│  ─────────────────── │ ──────── │ ───── │
│  Amount (+340%)      │ High     │ 0.35  │
│  New Country         │ Medium   │ 0.28  │
│  Time (3:42 AM)      │ Medium   │ 0.19  │
│  Velocity (3/24h)    │ Low      │ 0.10  │
├─────────────────────────────────────────┤
│  ✅ GDPR Art. 22 Compliant              │
│  ✅ Audit Trail Generated               │
└─────────────────────────────────────────┘
```

### Key Message
> "This is explainable AI. Regulators can audit it. Compliance officers trust it."

---

## Scene 4: Approval Workflow (60 seconds)

### Narration
> "High-risk decisions require human oversight. The governance workflow automatically routes to the right approvers."

### Workflow Display
```
┌─────────────────────────────────────────┐
│  ⚠️ APPROVAL REQUIRED                   │
├─────────────────────────────────────────┤
│  Risk Level: HIGH                       │
│  Required Approvers:                    │
│                                         │
│  [👤] Data Science Lead    ⏳ Pending   │
│  [👤] Compliance Officer   ⏳ Pending   │
│                                         │
│  Deadline: 4 hours                      │
│  Auto-escalate: Enabled                 │
└─────────────────────────────────────────┘
```

### Approval Options
- ✅ **Approve** — Transaction proceeds
- ❌ **Reject** — Transaction blocked
- ⬆️ **Escalate** — Route to senior management

### Key Message
> "Human-in-the-loop. Every decision is logged. No black-box AI."

---

## Scene 5: Decision Actions (30 seconds)

### Narration
> "The compliance officer reviews the explainability report and makes a decision."

### Action Taken
```
Decision: REJECT
Reason: New recipient in high-risk jurisdiction
Approver: Maria Santos (Compliance Officer)
Timestamp: 2024-01-15 09:23:41 CET
```

### Key Message
> "Decision made in minutes, not days. Fully documented."

---

## Scene 6: Incident Response (60 seconds)

### Narration
> "What happens when an AI model degrades? Kvantom-Zoo handles it automatically."

### Alert Display
```
┌─────────────────────────────────────────┐
│  🚨 MODEL PERFORMANCE ALERT             │
├─────────────────────────────────────────┤
│  Model: fraud_detection_v2.4.0          │
│  Accuracy: 97% → 89% ⚠️                 │
│  False Positives: +23%                  │
│  Detected: 2024-01-15 08:15 CET         │
├─────────────────────────────────────────┤
│  [🔙 Rollback to v2.3.1]  [📊 Analyze]  │
└─────────────────────────────────────────┘
```

### Rollback Action
```
✅ Model v2.3.1 restored
✅ Performance normalized: 97.2%
✅ Incident logged in audit trail
✅ Stakeholders notified
```

### Key Message
> "One-click rollback. The bank is never exposed to a failing AI."

---

## Scene 7: Audit Trail & Reporting (45 seconds)

### Narration
> "Every decision, every model change, every approval — fully logged and exportable."

### Audit Report
```
┌─────────────────────────────────────────┐
│  📋 AUDIT REPORT                        │
├─────────────────────────────────────────┤
│  Period: 2024-01-01 to 2024-01-15       │
│  Transactions Analyzed: 45,892          │
│  AI Flags: 127                          │
│  Approvals: 89                          │
│  Rejections: 38                         │
│  Model Changes: 2                       │
│  Incidents: 1 (resolved)                │
├─────────────────────────────────────────┤
│  [📥 Export PDF]  [📧 Send to Regulator]│
│  Link expires: 7 days (signed URL)      │
└─────────────────────────────────────────┘
```

### Key Message
> "Regulator asks for evidence? One click. No scrambling."

---

## 🎯 Closing Statement

> "This is Kvantom-Zoo Finance.  
> AI that banks can actually deploy.  
> Compliant. Explainable. Auditable.  
> Ready for EU AI Act, GDPR, and SOC2."

---

## 📊 Demo Metrics Summary

| Metric | Value |
|--------|-------|
| Demo Duration | 5-7 minutes |
| Scenes | 7 |
| Key Messages | 7 |
| Compliance Standards | GDPR, EU AI Act, SOC2, ISO 27001 |

---

## 🔗 Related Documents

- [Architecture Diagram](../diagrams/bank-demo-flow.mmd)
- [AI Model Governance](../05_AI_Analytics/AI_Model_Governance.md)
- [Security Policy](../04_Security_Compliance/Security_Policy.md)
- [Investor Pitch Deck](./Investor_Pitch_Deck.md)
