import { useState, useEffect, useCallback } from 'react';

export interface ReputationScore {
  // Core score
  totalScore: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
  
  // Component scores
  affiliateScore: number;
  daoScore: number;
  tokenScore: number;
  trustScore: number;
  
  // Detailed breakdown
  breakdown: {
    // Affiliate metrics
    totalReferrals: number;
    activeReferrals: number;
    totalEarnings: number;
    conversionRate: number;
    
    // DAO metrics
    proposalsCreated: number;
    votesParticipated: number;
    votingPowerUsed: number;
    
    // Token metrics
    qcxBalance: number;
    stakedAmount: number;
    badgesEarned: number;
    nftTier: number;
    
    // Trust metrics
    accountAge: number; // days
    kycVerified: boolean;
    twoFactorEnabled: boolean;
    
    // Anti-sybil flags
    fraudFlags: number;
    ipViolations: number;
    suspiciousActivity: boolean;
  };
  
  // Risk assessment
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  trustMultiplier: number;
  
  // Capabilities
  canList: boolean;
  canTrade: boolean;
  canPropose: boolean;
  canVote: boolean;
  
  // Tier-based limits (NEW)
  payoutLimits: {
    dailyLimit: number;
    weeklyLimit: number;
    monthlyLimit: number;
    singleTxLimit: number;
  };
}

export interface ReputationSnapshot {
  snapshotId: string;
  userId: string;
  totalScore: number;
  tier: ReputationScore['tier'];
  breakdown: ReputationScore['breakdown'];
  createdAt: string;
  proposalId?: string;
}

interface ReputationConfig {
  // Weights for score calculation
  weights: {
    affiliate: number;
    dao: number;
    token: number;
    trust: number;
  };
  
  // Tier thresholds
  tiers: {
    bronze: number;
    silver: number;
    gold: number;
    platinum: number;
    diamond: number;
  };
  
  // Payout limits per tier (NEW)
  payoutLimits: {
    bronze: { daily: number; weekly: number; monthly: number; single: number };
    silver: { daily: number; weekly: number; monthly: number; single: number };
    gold: { daily: number; weekly: number; monthly: number; single: number };
    platinum: { daily: number; weekly: number; monthly: number; single: number };
    diamond: { daily: number; weekly: number; monthly: number; single: number };
  };
}

const DEFAULT_CONFIG: ReputationConfig = {
  weights: {
    affiliate: 0.35,
    dao: 0.25,
    token: 0.25,
    trust: 0.15,
  },
  tiers: {
    bronze: 0,
    silver: 100,
    gold: 250,
    platinum: 500,
    diamond: 1000,
  },
  payoutLimits: {
    bronze: { daily: 100, weekly: 500, monthly: 1500, single: 50 },
    silver: { daily: 500, weekly: 2500, monthly: 7500, single: 250 },
    gold: { daily: 2000, weekly: 10000, monthly: 30000, single: 1000 },
    platinum: { daily: 10000, weekly: 50000, monthly: 150000, single: 5000 },
    diamond: { daily: 50000, weekly: 250000, monthly: 750000, single: 25000 },
  },
};

// Calculate individual component scores
const calculateAffiliateScore = (breakdown: ReputationScore['breakdown']): number => {
  let score = 0;
  
  // Referral activity (max 300)
  score += Math.min(breakdown.totalReferrals * 5, 150);
  score += Math.min(breakdown.activeReferrals * 3, 90);
  score += Math.min(breakdown.conversionRate * 0.6, 60);
  
  // Earnings contribution (max 200)
  score += Math.min(breakdown.totalEarnings / 100, 200);
  
  return Math.round(score);
};

const calculateDAOScore = (breakdown: ReputationScore['breakdown']): number => {
  let score = 0;
  
  // Governance participation (max 300)
  score += Math.min(breakdown.proposalsCreated * 25, 100);
  score += Math.min(breakdown.votesParticipated * 5, 150);
  score += Math.min(breakdown.votingPowerUsed / 10, 50);
  
  return Math.round(score);
};

const calculateTokenScore = (breakdown: ReputationScore['breakdown']): number => {
  let score = 0;
  
  // Token holdings (max 250) - with diminishing returns
  const qcxScore = Math.sqrt(breakdown.qcxBalance) * 2;
  const stakedScore = Math.sqrt(breakdown.stakedAmount) * 2.5;
  score += Math.min(qcxScore, 100);
  score += Math.min(stakedScore, 100);
  
  // Badges and NFTs (max 150)
  score += breakdown.badgesEarned * 15;
  score += breakdown.nftTier * 30;
  
  // Apply soft cap to prevent "buy-in reputation"
  return Math.round(Math.min(score, 400));
};

const calculateTrustScore = (breakdown: ReputationScore['breakdown']): number => {
  let score = 0;
  
  // Account maturity (max 100)
  score += Math.min(breakdown.accountAge / 3, 100);
  
  // Verification bonuses (max 100)
  if (breakdown.kycVerified) score += 50;
  if (breakdown.twoFactorEnabled) score += 50;
  
  // Anti-sybil penalties
  score -= breakdown.fraudFlags * 25;
  score -= breakdown.ipViolations * 15;
  if (breakdown.suspiciousActivity) score -= 50;
  
  return Math.max(0, Math.round(score));
};

const determineTier = (score: number, config: ReputationConfig): ReputationScore['tier'] => {
  if (score >= config.tiers.diamond) return 'Diamond';
  if (score >= config.tiers.platinum) return 'Platinum';
  if (score >= config.tiers.gold) return 'Gold';
  if (score >= config.tiers.silver) return 'Silver';
  return 'Bronze';
};

const determineRiskLevel = (breakdown: ReputationScore['breakdown']): ReputationScore['riskLevel'] => {
  if (breakdown.suspiciousActivity || breakdown.fraudFlags >= 3) return 'critical';
  if (breakdown.fraudFlags >= 2 || breakdown.ipViolations >= 3) return 'high';
  if (breakdown.fraudFlags >= 1 || breakdown.ipViolations >= 1) return 'medium';
  return 'low';
};

const calculateTrustMultiplier = (breakdown: ReputationScore['breakdown']): number => {
  let multiplier = 1.0;
  
  // Positive factors
  if (breakdown.kycVerified) multiplier += 0.2;
  if (breakdown.twoFactorEnabled) multiplier += 0.1;
  if (breakdown.accountAge > 180) multiplier += 0.15;
  if (breakdown.accountAge > 365) multiplier += 0.15;
  
  // Negative factors
  multiplier -= breakdown.fraudFlags * 0.25;
  multiplier -= breakdown.ipViolations * 0.1;
  if (breakdown.suspiciousActivity) multiplier -= 0.5;
  
  return Math.max(0.1, Math.min(2.0, multiplier));
};

const getPayoutLimits = (tier: ReputationScore['tier'], config: ReputationConfig): ReputationScore['payoutLimits'] => {
  const tierKey = tier.toLowerCase() as keyof typeof config.payoutLimits;
  const limits = config.payoutLimits[tierKey];
  return {
    dailyLimit: limits.daily,
    weeklyLimit: limits.weekly,
    monthlyLimit: limits.monthly,
    singleTxLimit: limits.single,
  };
};

export const useReputationScore = (userId?: string) => {
  const [reputation, setReputation] = useState<ReputationScore | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const calculateReputation = useCallback((breakdown: ReputationScore['breakdown']): ReputationScore => {
    const config = DEFAULT_CONFIG;
    
    // Calculate component scores
    const affiliateScore = calculateAffiliateScore(breakdown);
    const daoScore = calculateDAOScore(breakdown);
    const tokenScore = calculateTokenScore(breakdown);
    const trustScore = calculateTrustScore(breakdown);
    
    // Calculate weighted total
    const totalScore = Math.round(
      affiliateScore * config.weights.affiliate +
      daoScore * config.weights.dao +
      tokenScore * config.weights.token +
      trustScore * config.weights.trust
    );
    
    const tier = determineTier(totalScore, config);
    const riskLevel = determineRiskLevel(breakdown);
    const trustMultiplier = calculateTrustMultiplier(breakdown);
    const payoutLimits = getPayoutLimits(tier, config);
    
    // Determine capabilities based on score and risk
    const canVote = totalScore >= 10 && riskLevel !== 'critical';
    const canPropose = totalScore >= 50 && riskLevel !== 'critical' && riskLevel !== 'high';
    const canList = totalScore >= 25 && riskLevel !== 'critical';
    const canTrade = totalScore >= 10 && riskLevel !== 'critical';
    
    return {
      totalScore,
      tier,
      affiliateScore,
      daoScore,
      tokenScore,
      trustScore,
      breakdown,
      riskLevel,
      trustMultiplier,
      canList,
      canTrade,
      canPropose,
      canVote,
      payoutLimits,
    };
  }, []);

  const createSnapshot = useCallback((reputation: ReputationScore, proposalId?: string): ReputationSnapshot => {
    return {
      snapshotId: `snap_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: userId || '',
      totalScore: reputation.totalScore,
      tier: reputation.tier,
      breakdown: { ...reputation.breakdown },
      createdAt: new Date().toISOString(),
      proposalId,
    };
  }, [userId]);

  const fetchReputation = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    
    try {
      setIsLoading(true);
      
      // TODO: Replace with actual Supabase queries
      // For now, using mock data that simulates real calculation
      const mockBreakdown: ReputationScore['breakdown'] = {
        // Affiliate metrics
        totalReferrals: 47,
        activeReferrals: 32,
        totalEarnings: 12450,
        conversionRate: 68,
        
        // DAO metrics
        proposalsCreated: 2,
        votesParticipated: 15,
        votingPowerUsed: 850,
        
        // Token metrics
        qcxBalance: 2450,
        stakedAmount: 1000,
        badgesEarned: 3,
        nftTier: 1,
        
        // Trust metrics
        accountAge: 245,
        kycVerified: true,
        twoFactorEnabled: true,
        
        // Anti-sybil
        fraudFlags: 0,
        ipViolations: 0,
        suspiciousActivity: false,
      };
      
      const calculatedReputation = calculateReputation(mockBreakdown);
      setReputation(calculatedReputation);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch reputation'));
    } finally {
      setIsLoading(false);
    }
  }, [userId, calculateReputation]);

  useEffect(() => {
    fetchReputation();
  }, [fetchReputation]);

  const refresh = useCallback(() => {
    fetchReputation();
  }, [fetchReputation]);

  const getSnapshot = useCallback((proposalId?: string): ReputationSnapshot | null => {
    if (!reputation) return null;
    return createSnapshot(reputation, proposalId);
  }, [reputation, createSnapshot]);

  const checkPayoutEligibility = useCallback((amount: number, period: 'single' | 'daily' | 'weekly' | 'monthly' = 'single'): { eligible: boolean; limit: number; remaining: number } => {
    if (!reputation) {
      return { eligible: false, limit: 0, remaining: 0 };
    }
    
    const limitMap = {
      single: reputation.payoutLimits.singleTxLimit,
      daily: reputation.payoutLimits.dailyLimit,
      weekly: reputation.payoutLimits.weeklyLimit,
      monthly: reputation.payoutLimits.monthlyLimit,
    };
    
    const limit = limitMap[period];
    // TODO: Fetch actual used amounts from database
    const used = 0; // Placeholder
    const remaining = limit - used;
    
    return {
      eligible: amount <= remaining && reputation.riskLevel !== 'critical',
      limit,
      remaining,
    };
  }, [reputation]);

  return {
    reputation,
    isLoading,
    error,
    refresh,
    getSnapshot,
    checkPayoutEligibility,
  };
};

export default useReputationScore;
