import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Shield,
  Star,
  TrendingUp,
  Users,
  Vote,
  Coins,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Lock,
  Fingerprint,
  Award,
  Zap,
} from 'lucide-react';
import { useReputationScore, ReputationScore as ReputationType } from '@/hooks/useReputationScore';

interface ReputationScoreProps {
  userId?: string;
  compact?: boolean;
}

const getTierConfig = (tier: ReputationType['tier']) => {
  const configs = {
    Bronze: { color: 'from-amber-600 to-orange-700', icon: '🥉', textColor: 'text-amber-500' },
    Silver: { color: 'from-gray-300 to-gray-500', icon: '🥈', textColor: 'text-gray-400' },
    Gold: { color: 'from-yellow-400 to-amber-500', icon: '🥇', textColor: 'text-yellow-500' },
    Platinum: { color: 'from-violet-400 to-purple-600', icon: '🏆', textColor: 'text-purple-500' },
    Diamond: { color: 'from-cyan-400 to-blue-500', icon: '💎', textColor: 'text-cyan-400' },
  };
  return configs[tier];
};

const getRiskConfig = (riskLevel: ReputationType['riskLevel']) => {
  const configs = {
    low: { color: 'bg-green-500', label: 'Alacsony kockázat', icon: CheckCircle },
    medium: { color: 'bg-yellow-500', label: 'Közepes kockázat', icon: AlertTriangle },
    high: { color: 'bg-orange-500', label: 'Magas kockázat', icon: AlertTriangle },
    critical: { color: 'bg-red-500', label: 'Kritikus kockázat', icon: XCircle },
  };
  return configs[riskLevel];
};

const ReputationScore: React.FC<ReputationScoreProps> = ({ userId, compact = false }) => {
  const { reputation, isLoading } = useReputationScore(userId || 'current-user');

  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardContent className="py-8">
          <div className="h-32 bg-muted rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  if (!reputation) {
    return null;
  }

  const tierConfig = getTierConfig(reputation.tier);
  const riskConfig = getRiskConfig(reputation.riskLevel);
  const RiskIcon = riskConfig.icon;

  if (compact) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted transition-colors">
              <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${tierConfig.color} flex items-center justify-center`}>
                <span className="text-sm">{tierConfig.icon}</span>
              </div>
              <div>
                <p className="font-bold text-lg">{reputation.totalScore}</p>
                <p className="text-xs text-muted-foreground">{reputation.tier}</p>
              </div>
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="w-64 p-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Affiliate</span>
                <span className="font-medium">{reputation.affiliateScore}</span>
              </div>
              <div className="flex justify-between">
                <span>DAO</span>
                <span className="font-medium">{reputation.daoScore}</span>
              </div>
              <div className="flex justify-between">
                <span>Token</span>
                <span className="font-medium">{reputation.tokenScore}</span>
              </div>
              <div className="flex justify-between">
                <span>Trust</span>
                <span className="font-medium">×{reputation.trustMultiplier.toFixed(2)}</span>
              </div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Score Card */}
      <Card className={`bg-gradient-to-br ${tierConfig.color}/10 border-2 border-${tierConfig.textColor}/20`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Reputation Score
          </CardTitle>
          <CardDescription>
            Egységes reputációs pontszám az affiliate, DAO és token aktivitás alapján
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-8">
            {/* Score Circle */}
            <div className="relative">
              <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${tierConfig.color} flex items-center justify-center shadow-lg`}>
                <div className="w-28 h-28 rounded-full bg-background flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold">{reputation.totalScore}</span>
                  <span className="text-sm text-muted-foreground">{reputation.tier}</span>
                </div>
              </div>
              <div className="absolute -top-2 -right-2 text-3xl">{tierConfig.icon}</div>
            </div>

            {/* Score Breakdown */}
            <div className="flex-1 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <Users className="h-5 w-5 mx-auto mb-1 text-orange-500" />
                  <p className="text-2xl font-bold">{reputation.affiliateScore}</p>
                  <p className="text-xs text-muted-foreground">Affiliate</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <Vote className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                  <p className="text-2xl font-bold">{reputation.daoScore}</p>
                  <p className="text-xs text-muted-foreground">DAO</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <Coins className="h-5 w-5 mx-auto mb-1 text-yellow-500" />
                  <p className="text-2xl font-bold">{reputation.tokenScore}</p>
                  <p className="text-xs text-muted-foreground">Token</p>
                </div>
              </div>

              {/* Trust & Risk */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <RiskIcon className={`h-4 w-4 ${riskConfig.color === 'bg-green-500' ? 'text-green-500' : riskConfig.color === 'bg-yellow-500' ? 'text-yellow-500' : 'text-red-500'}`} />
                  <span className="text-sm">{riskConfig.label}</span>
                </div>
                <Badge variant="outline" className="ml-auto">
                  Trust ×{reputation.trustMultiplier.toFixed(2)}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Capabilities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Képességek
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div className={`p-4 rounded-lg border ${reputation.canVote ? 'bg-green-500/10 border-green-500/30' : 'bg-muted/50 opacity-50'}`}>
              <Vote className={`h-6 w-6 mb-2 ${reputation.canVote ? 'text-green-500' : 'text-muted-foreground'}`} />
              <p className="font-medium">Szavazás</p>
              <p className="text-xs text-muted-foreground">{reputation.canVote ? 'Engedélyezve' : 'Nem elérhető'}</p>
            </div>
            <div className={`p-4 rounded-lg border ${reputation.canPropose ? 'bg-blue-500/10 border-blue-500/30' : 'bg-muted/50 opacity-50'}`}>
              <TrendingUp className={`h-6 w-6 mb-2 ${reputation.canPropose ? 'text-blue-500' : 'text-muted-foreground'}`} />
              <p className="font-medium">Javaslat</p>
              <p className="text-xs text-muted-foreground">{reputation.canPropose ? 'Engedélyezve' : 'Min. 50 pont'}</p>
            </div>
            <div className={`p-4 rounded-lg border ${reputation.canList ? 'bg-purple-500/10 border-purple-500/30' : 'bg-muted/50 opacity-50'}`}>
              <Star className={`h-6 w-6 mb-2 ${reputation.canList ? 'text-purple-500' : 'text-muted-foreground'}`} />
              <p className="font-medium">Listázás</p>
              <p className="text-xs text-muted-foreground">{reputation.canList ? 'Engedélyezve' : 'Min. 25 pont'}</p>
            </div>
            <div className={`p-4 rounded-lg border ${reputation.canTrade ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-muted/50 opacity-50'}`}>
              <Coins className={`h-6 w-6 mb-2 ${reputation.canTrade ? 'text-yellow-500' : 'text-muted-foreground'}`} />
              <p className="font-medium">Kereskedés</p>
              <p className="text-xs text-muted-foreground">{reputation.canTrade ? 'Engedélyezve' : 'Min. 10 pont'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Trust Factors */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Fingerprint className="h-5 w-5" />
              Trust Faktorok
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                <span>KYC Verifikáció</span>
              </div>
              {reputation.breakdown.kycVerified ? (
                <Badge className="bg-green-500">Verified</Badge>
              ) : (
                <Badge variant="outline">Hiányzik</Badge>
              )}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>2FA</span>
              </div>
              {reputation.breakdown.twoFactorEnabled ? (
                <Badge className="bg-green-500">Aktív</Badge>
              ) : (
                <Badge variant="outline">Inaktív</Badge>
              )}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                <span>Fiók kora</span>
              </div>
              <span className="font-medium">{reputation.breakdown.accountAge} nap</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4" />
                <span>Szerzett jelvények</span>
              </div>
              <span className="font-medium">{reputation.breakdown.badgesEarned}</span>
            </div>
          </CardContent>
        </Card>

        {/* Anti-Sybil Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Anti-Sybil Státusz
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Fraud jelzések</span>
              <Badge variant={reputation.breakdown.fraudFlags > 0 ? 'destructive' : 'outline'}>
                {reputation.breakdown.fraudFlags}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>IP megsértések</span>
              <Badge variant={reputation.breakdown.ipViolations > 0 ? 'destructive' : 'outline'}>
                {reputation.breakdown.ipViolations}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Gyanús aktivitás</span>
              {reputation.breakdown.suspiciousActivity ? (
                <Badge className="bg-red-500">Észlelve</Badge>
              ) : (
                <Badge className="bg-green-500">Tiszta</Badge>
              )}
            </div>
            <div className="pt-2 border-t">
              <div className="flex items-center justify-between">
                <span className="font-medium">Kockázati szint</span>
                <div className={`px-3 py-1 rounded-full text-white text-sm ${riskConfig.color}`}>
                  {riskConfig.label}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Score Progress to Next Tier */}
      <Card>
        <CardContent className="py-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between mb-2">
                <span className="text-sm text-muted-foreground">Haladás a következő szintre</span>
                <span className="text-sm font-medium">{reputation.tier} → {getNextTier(reputation.tier)}</span>
              </div>
              <Progress value={getTierProgress(reputation.totalScore, reputation.tier)} className="h-3" />
              <p className="text-xs text-muted-foreground mt-1">
                {getPointsToNextTier(reputation.totalScore, reputation.tier)} pont szükséges
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Helper functions
const getNextTier = (currentTier: ReputationType['tier']): string => {
  const tiers = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];
  const currentIndex = tiers.indexOf(currentTier);
  return currentIndex < tiers.length - 1 ? tiers[currentIndex + 1] : 'Max';
};

const getTierProgress = (score: number, tier: ReputationType['tier']): number => {
  const thresholds = { Bronze: 0, Silver: 100, Gold: 250, Platinum: 500, Diamond: 1000 };
  const nextThresholds = { Bronze: 100, Silver: 250, Gold: 500, Platinum: 1000, Diamond: 1000 };
  
  const current = thresholds[tier];
  const next = nextThresholds[tier];
  
  if (tier === 'Diamond') return 100;
  return Math.min(100, ((score - current) / (next - current)) * 100);
};

const getPointsToNextTier = (score: number, tier: ReputationType['tier']): number => {
  const nextThresholds = { Bronze: 100, Silver: 250, Gold: 500, Platinum: 1000, Diamond: 0 };
  return Math.max(0, nextThresholds[tier] - score);
};

export default ReputationScore;
