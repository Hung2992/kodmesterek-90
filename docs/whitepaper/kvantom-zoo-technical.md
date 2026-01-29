# Kvantom-Zoo Technical Whitepaper

> **Version:** 1.0
> **Last Updated:** 2025-01
> **Status:** Production Ready

---

## Abstract

Kvantom-Zoo is a community-driven growth and governance ecosystem built on top of the Kvantom Web3 ERP platform. This whitepaper describes the technical architecture, smart contract specifications, tokenomics, and governance mechanics that power the ecosystem.

---

## 1. Architecture Overview

### 1.1 System Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────────┐ │
│  │   Affiliate  │ │     DAO      │ │   Token & Rewards        │ │
│  │   Dashboard  │ │  Governance  │ │   Management             │ │
│  └──────────────┘ └──────────────┘ └──────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                    STRATEGIC INFRASTRUCTURE                      │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────────┐ │
│  │  Reputation  │ │   Payout     │ │   Governance             │ │
│  │   System     │ │   Bridge     │ │   Roadmap                │ │
│  └──────────────┘ └──────────────┘ └──────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                      DATA LAYER (Supabase)                       │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────────┐ │
│  │  referral_*  │ │    dao_*     │ │   platform_settings      │ │
│  │   tables     │ │   tables     │ │   + audit tables         │ │
│  └──────────────┘ └──────────────┘ └──────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                     BLOCKCHAIN LAYER                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────────┐ │
│  │  QCX Token   │ │ NFT Member-  │ │   DAO Governor           │ │
│  │  (ERC-20)    │ │ ship (ERC721)│ │   Contract               │ │
│  └──────────────┘ └──────────────┘ └──────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Multi-Chain Support

| Chain | Chain ID | Purpose | Status |
|-------|----------|---------|--------|
| Ethereum Mainnet | 1 | Primary settlement | Production |
| Polygon | 137 | Low-cost transactions | Production |
| Base | 8453 | Coinbase ecosystem | Production |
| Arbitrum One | 42161 | L2 scaling | Production |

---

## 2. Reputation System

### 2.1 Score Calculation

The reputation score is a weighted composite of four component scores:

```typescript
totalScore = (
  affiliateScore * 0.35 +
  daoScore * 0.25 +
  tokenScore * 0.25 +
  trustScore * 0.15
)
```

### 2.2 Component Scoring

#### 2.2.1 Affiliate Score (max 500 points)

```typescript
affiliateScore = min(totalReferrals * 5, 150) +
                 min(activeReferrals * 3, 90) +
                 min(conversionRate * 0.6, 60) +
                 min(totalEarnings / 100, 200)
```

#### 2.2.2 DAO Score (max 300 points)

```typescript
daoScore = min(proposalsCreated * 25, 100) +
           min(votesParticipated * 5, 150) +
           min(votingPowerUsed / 10, 50)
```

#### 2.2.3 Token Score (max 400 points)

```typescript
tokenScore = min(qcxBalance / 10, 100) +
             min(stakedAmount / 5, 100) +
             min(badgesEarned * 15, 150) +
             nftTier * 30
```

#### 2.2.4 Trust Score (max 200 points)

```typescript
trustScore = min(accountAgeDays / 3, 100) +
             (kycVerified ? 50 : 0) +
             (twoFactorEnabled ? 50 : 0) -
             (fraudFlags * 25) -
             (ipViolations * 15) -
             (suspiciousActivity ? 50 : 0)
```

### 2.3 Tier System

| Tier | Threshold | Capabilities |
|------|-----------|--------------|
| Bronze | 0 | Basic access |
| Silver | 100 | Enhanced features |
| Gold | 250 | Priority support |
| Platinum | 500 | Governance access |
| Diamond | 1000 | Full privileges |

### 2.4 Risk Assessment

```typescript
riskLevel = 
  (suspiciousActivity || fraudFlags >= 3) ? 'critical' :
  (fraudFlags >= 2 || ipViolations >= 3) ? 'high' :
  (fraudFlags >= 1 || ipViolations >= 1) ? 'medium' : 'low'
```

### 2.5 Trust Multiplier

```typescript
multiplier = 1.0
  + (kycVerified ? 0.2 : 0)
  + (twoFactorEnabled ? 0.1 : 0)
  + (accountAge > 180 ? 0.15 : 0)
  + (accountAge > 365 ? 0.15 : 0)
  - (fraudFlags * 0.25)
  - (ipViolations * 0.1)
  - (suspiciousActivity ? 0.5 : 0)

// Clamped to [0.1, 2.0]
```

### 2.6 Capability Gates

| Capability | Requirements |
|------------|--------------|
| `canVote` | score ≥ 10 AND risk ≠ critical |
| `canPropose` | score ≥ 50 AND risk ∉ {high, critical} |
| `canList` | score ≥ 25 AND risk ≠ critical |
| `canTrade` | score ≥ 10 AND risk ≠ critical |

---

## 3. Payout Bridge

### 3.1 Supported Methods

| Method | Fee | Min Amount | Settlement Time |
|--------|-----|------------|-----------------|
| Crypto (ETH) | 0.5% | 0.01 ETH | ~15 min |
| Crypto (USDC) | 0.1% | 10 USDC | ~15 min |
| Bank (SEPA) | €2 flat | €50 | 1-3 days |
| Stripe | 1.5% | €25 | 2-5 days |

### 3.2 Conversion Flow

```
┌──────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────┐
│   User   │───▶│  Edge Func   │───▶│   Provider   │───▶│  Payout  │
│ Request  │    │  Validation  │    │  Processing  │    │ Complete │
└──────────┘    └──────────────┘    └──────────────┘    └──────────┘
      │                │                   │                  │
      ▼                ▼                   ▼                  ▼
   Balance          Rate Lock         NAV Invoice        Ledger Entry
   Check            + Fee Calc        Generation         + Audit Log
```

### 3.3 NAV Invoice Generation

For Hungarian tax compliance, the system generates invoices with:

- Unique invoice number (INV-YYYYMMDD-XXXX format)
- QCX → HUF exchange rate at transaction time
- Crypto origin documentation
- VAT calculation (where applicable)
- Digital signature

### 3.4 Security Controls

1. **Balance Lock**: Reserved amount during processing
2. **Idempotency Key**: Prevents duplicate payouts
3. **Reputation Check**: Tier-based limits
4. **Fraud Scoring**: Real-time risk assessment

---

## 4. Governance System

### 4.1 Voting Power Calculation

```sql
CREATE OR REPLACE FUNCTION calculate_voting_power(p_user_id UUID)
RETURNS NUMERIC AS $$
DECLARE
  v_earnings NUMERIC;
  v_badge_multiplier NUMERIC;
  v_longevity_bonus NUMERIC;
  v_raw_power NUMERIC;
BEGIN
  -- Get total earnings
  SELECT COALESCE(SUM(amount), 0) INTO v_earnings
  FROM referral_earnings WHERE user_id = p_user_id;
  
  -- Calculate badge multiplier
  SELECT COALESCE(SUM(b.voting_multiplier), 1.0) INTO v_badge_multiplier
  FROM user_affiliate_badges uab
  JOIN affiliate_badges b ON b.id = uab.badge_id
  WHERE uab.user_id = p_user_id;
  
  -- Longevity bonus (days since first referral)
  SELECT COALESCE(EXTRACT(DAY FROM NOW() - MIN(created_at)) / 30, 0)
  INTO v_longevity_bonus
  FROM company_referrals WHERE referrer_user_id = p_user_id;
  
  -- Calculate raw power
  v_raw_power := (v_earnings * v_badge_multiplier) + (v_longevity_bonus * 10);
  
  -- Apply cap to prevent plutocracy
  RETURN LEAST(v_raw_power, 1000);
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;
```

### 4.2 Proposal Types

| Type | Quorum | Approval | Treasury Access |
|------|--------|----------|-----------------|
| `parameter` | 10% | 50% | No |
| `treasury` | 25% | 66% | Yes (capped) |
| `governance` | 30% | 75% | No |
| `emergency` | 5% | 80% | Circuit breaker |

### 4.3 Proposal Lifecycle

```
Created → Voting → Ended → Executed/Rejected
   │         │        │           │
   ▼         ▼        ▼           ▼
 7 days   Active   Quorum      tx_hash
 notice   period   check       logged
```

### 4.4 Governance → Roadmap Binding

When a proposal is approved:

1. Automatic backlog entry created
2. Priority assigned based on voting power used
3. Treasury allocation (if applicable)
4. Execution tracking begins

```typescript
interface RoadmapItem {
  proposalId: string;
  title: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'backlog' | 'planned' | 'in_progress' | 'shipped';
  votingPowerUsed: number;
  treasuryAllocation: number;
  targetQuarter: string;
}
```

---

## 5. Token Economics (QCX)

### 5.1 Token Specification

| Property | Value |
|----------|-------|
| Name | Kvantom Ecosystem Token |
| Symbol | QCX |
| Standard | ERC-20 |
| Decimals | 18 |
| Max Supply | 1,000,000,000 QCX |
| Initial Supply | 100,000,000 QCX |

### 5.2 Distribution

| Allocation | Percentage | Vesting |
|------------|------------|---------|
| Community Rewards | 40% | 4 years linear |
| Team & Advisors | 15% | 1 year cliff + 3 years linear |
| Treasury | 20% | DAO controlled |
| Liquidity | 10% | Immediate |
| Strategic Partners | 10% | 6 months cliff + 2 years linear |
| Reserve | 5% | Emergency only |

### 5.3 Utility

1. **Governance**: Voting power in DAO
2. **Staking**: Earn rewards + badge multipliers
3. **Fee Discounts**: Reduced payout bridge fees
4. **Access**: Premium features unlock
5. **NFT Minting**: Required for membership tiers

### 5.4 Reward Mechanics

| Action | Reward |
|--------|--------|
| Referral (Bronze) | 50 QCX |
| Referral (Silver) | 75 QCX |
| Referral (Gold+) | 100 QCX |
| Vote Participation | 5 QCX |
| Proposal Creation | 25 QCX |
| Staking (APY) | 5-15% |
| Badge Achievement | Variable |

---

## 6. NFT Membership System

### 6.1 Tier Structure

| Tier | ID | Mint Cost | Benefits |
|------|----|-----------|----------|
| Bronze | 1 | 100 QCX | Basic access |
| Silver | 2 | 500 QCX | 10% fee discount |
| Gold | 3 | 2,500 QCX | 25% fee discount + priority |
| Platinum | 4 | 10,000 QCX | 40% fee discount + exclusive |
| Diamond | 5 | Invite | 50% fee discount + governance |

### 6.2 Benefits Matrix

| Benefit | Bronze | Silver | Gold | Platinum | Diamond |
|---------|--------|--------|------|----------|---------|
| Fee Discount | 0% | 10% | 25% | 40% | 50% |
| Voting Power Boost | 1x | 1.1x | 1.25x | 1.5x | 2x |
| Support Priority | Standard | Fast | Priority | VIP | Dedicated |
| Exclusive Features | — | ✓ | ✓✓ | ✓✓✓ | ✓✓✓✓ |
| Early Access | — | — | ✓ | ✓ | ✓ |

---

## 7. Anti-Fraud System

### 7.1 Detection Mechanisms

1. **IP Velocity**: Max referrals per IP per day
2. **Device Fingerprinting**: Unique device tracking
3. **Email Domain Analysis**: Disposable email detection
4. **Behavioral Analysis**: Unusual patterns
5. **Cross-reference**: Known fraud database

### 7.2 Fraud Event Logging

```sql
CREATE TABLE referral_fraud_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id UUID REFERENCES auth.users(id),
  referred_company_id UUID,
  event_type TEXT NOT NULL,
  ip_address INET,
  device_fingerprint TEXT,
  email_domain TEXT,
  risk_score INTEGER,
  action_taken TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 7.3 Automated Responses

| Risk Level | Action |
|------------|--------|
| Low (0-30) | Log only |
| Medium (31-60) | Flag for review |
| High (61-80) | Hold payouts |
| Critical (81-100) | Account freeze + investigation |

---

## 8. Database Schema

### 8.1 Core Tables

- `referral_codes` - Affiliate referral codes
- `company_referrals` - Referral relationships
- `referral_earnings` - Earnings ledger
- `referral_payouts` - Payout history
- `referral_fraud_events` - Fraud detection

### 8.2 DAO Tables

- `dao_proposals` - Governance proposals
- `dao_votes` - Vote records
- `platform_settings` - DAO-modifiable settings

### 8.3 Gamification Tables

- `affiliate_badges` - Badge definitions
- `user_affiliate_badges` - User achievements
- `nft_memberships` - NFT ownership records

### 8.4 RLS Policies

All tables are protected by Row Level Security:

- Users can only access their own data
- Admins have full read access
- Service role required for writes to audit tables
- Fraud events are read-only for regular users

---

## 9. API Reference

### 9.1 Edge Functions

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/qcx-payout-bridge` | POST | Process payouts |
| `/reputation-score` | GET | Calculate reputation |
| `/dao-vote` | POST | Cast votes |
| `/mint-membership` | POST | NFT minting |

### 9.2 Database Functions

| Function | Purpose |
|----------|---------|
| `calculate_voting_power(user_id)` | Compute DAO voting power |
| `process_referral_payout(...)` | Handle payout logic |
| `check_fraud_indicators(...)` | Anti-fraud analysis |
| `update_reputation_score(...)` | Recalculate reputation |

---

## 10. Security Considerations

### 10.1 Smart Contract Audits

- [ ] QCX Token - Pending audit
- [ ] NFT Membership - Pending audit
- [ ] DAO Governor - Pending audit

### 10.2 Database Security

- RLS enabled on all tables
- SECURITY DEFINER functions for privileged ops
- Audit logging for all mutations
- Encryption at rest (Supabase managed)

### 10.3 API Security

- JWT validation required
- Rate limiting (100 req/min)
- CORS properly configured
- Input validation (Zod schemas)

---

## 11. Roadmap

### Phase 1: Foundation (Complete)
- ✅ Core database schema
- ✅ Reputation system
- ✅ Payout bridge
- ✅ Governance roadmap binding

### Phase 2: Enhancement (Q2 2025)
- Reputation snapshot on proposal creation
- Tier-based payout limits
- Milestone payout triggers
- Enhanced fraud detection

### Phase 3: Scale (Q3-Q4 2025)
- Multi-chain expansion
- Fiat on-ramp integration
- Advanced analytics
- Mobile SDK

---

## Appendix A: Glossary

| Term | Definition |
|------|------------|
| QCX | Kvantom Ecosystem Token |
| Reputation Score | Composite metric of user trustworthiness |
| Payout Bridge | On-chain to off-chain value transfer |
| Governance Roadmap | DAO proposal to development binding |
| Trust Multiplier | Risk-adjusted score modifier |

---

## Appendix B: Contact

- Technical: [tech@kvantom.io]
- Legal: [legal@kvantom.io]
- Partnerships: [partners@kvantom.io]

---

*Document Version: 1.0 | Classification: Public*
