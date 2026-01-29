import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Coins, 
  Gift, 
  Star, 
  Wallet,
  Trophy,
  Zap,
  Award,
  TrendingUp,
  Lock,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

// Mock data - replace with real data
const mockTokenStats = {
  qcxBalance: 2450,
  stakedAmount: 1000,
  pendingRewards: 125,
  claimedRewards: 890,
  stakingAPY: 12.5
};

const mockBadges = [
  { id: 1, name: 'Early Adopter', description: 'Első 100 affiliate között', icon: Star, color: 'bg-purple-500', earned: true, multiplier: '1.5x' },
  { id: 2, name: 'Referral Master', description: '50+ sikeres ajánlás', icon: Trophy, color: 'bg-yellow-500', earned: true, multiplier: '2x' },
  { id: 3, name: 'Diamond Partner', description: 'Top 1% affiliate', icon: Award, color: 'bg-blue-500', earned: false, multiplier: '5x', progress: 68 },
  { id: 4, name: 'Whale', description: '10,000+ QCX staking', icon: Wallet, color: 'bg-green-500', earned: false, multiplier: '3x', progress: 10 },
];

const mockNFTTiers = [
  { tier: 'Bronze', level: 1, benefits: ['Basic voting', '5% fee discount', '1x multiplier'], owned: true, tokenId: '#1234' },
  { tier: 'Silver', level: 2, benefits: ['Priority support', '15% fee discount', '2x multiplier'], owned: false, price: 500 },
  { tier: 'Gold', level: 3, benefits: ['Exclusive access', '30% fee discount', '5x multiplier'], owned: false, price: 2000 },
  { tier: 'Platinum', level: 4, benefits: ['Advisory board', '50% fee discount', '10x multiplier'], owned: false, price: 10000 },
];

const mockRewardsHistory = [
  { id: 1, type: 'staking', amount: 25, date: '2024-01-15', status: 'claimed' },
  { id: 2, type: 'referral', amount: 150, date: '2024-01-10', status: 'pending' },
  { id: 3, type: 'badge', amount: 100, date: '2024-01-08', status: 'claimed' },
  { id: 4, type: 'activity', amount: 50, date: '2024-01-05', status: 'claimed' },
];

const TokenRewards = () => {
  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Bronze': return 'bg-amber-600';
      case 'Silver': return 'bg-slate-400';
      case 'Gold': return 'bg-yellow-500';
      case 'Platinum': return 'bg-purple-500';
      default: return 'bg-muted';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Token & Rewards</h1>
          <p className="text-muted-foreground">QCX tokenek, staking és jutalmak</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Coins className="h-4 w-4 mr-2" />
            QCX vásárlás
          </Button>
          <Button>
            <Gift className="h-4 w-4 mr-2" />
            Jutalmak begyűjtése
          </Button>
        </div>
      </div>

      {/* Token Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              QCX Egyenleg
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockTokenStats.qcxBalance.toLocaleString()} QCX</div>
            <p className="text-xs text-muted-foreground mt-1">≈ $2,450 USD</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Staking
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockTokenStats.stakedAmount.toLocaleString()} QCX</div>
            <div className="flex items-center gap-1 text-green-500 text-xs mt-1">
              <TrendingUp className="h-3 w-3" />
              {mockTokenStats.stakingAPY}% APY
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Gift className="h-4 w-4" />
              Függő jutalmak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">+{mockTokenStats.pendingRewards} QCX</div>
            <p className="text-xs text-muted-foreground mt-1">Begyűjtésre vár</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Összesen begyűjtve
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockTokenStats.claimedRewards.toLocaleString()} QCX</div>
            <p className="text-xs text-muted-foreground mt-1">Lifetime earnings</p>
          </CardContent>
        </Card>
      </div>

      {/* Badges Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Jelvények & Multiplierek
          </CardTitle>
          <CardDescription>
            Szerezz jelvényeket és növeld a szavazati erődet és a jutalmaidat
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {mockBadges.map((badge) => (
              <div 
                key={badge.id} 
                className={`p-4 rounded-lg border ${badge.earned ? 'bg-muted/50' : 'bg-background opacity-60'}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-2 rounded-lg ${badge.color}`}>
                    <badge.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold">{badge.name}</p>
                    <Badge variant="outline" className="text-xs">{badge.multiplier}</Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{badge.description}</p>
                {badge.earned ? (
                  <Badge className="bg-green-500">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Megszerzve
                  </Badge>
                ) : (
                  <div className="space-y-1">
                    <Progress value={badge.progress} className="h-2" />
                    <p className="text-xs text-muted-foreground">{badge.progress}% kész</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* NFT Membership Tiers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            NFT Membership Tiers
          </CardTitle>
          <CardDescription>
            Vásárolj NFT-t a magasabb tier előnyeiért
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            {mockNFTTiers.map((tier, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-lg border text-center ${tier.owned ? 'border-primary bg-primary/5' : ''}`}
              >
                <div className={`w-16 h-16 ${getTierColor(tier.tier)} rounded-full mx-auto mb-3 flex items-center justify-center`}>
                  <Star className="h-8 w-8 text-white" />
                </div>
                <h4 className="font-bold text-lg">{tier.tier}</h4>
                {tier.owned && (
                  <Badge className="mb-2">Owned {tier.tokenId}</Badge>
                )}
                <ul className="text-xs text-muted-foreground space-y-1 my-3">
                  {tier.benefits.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
                {tier.owned ? (
                  <Button variant="outline" className="w-full" disabled>
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Aktív
                  </Button>
                ) : (
                  <Button className="w-full">
                    <Coins className="h-4 w-4 mr-1" />
                    {tier.price} QCX
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rewards History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Jutalom történet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockRewardsHistory.map((reward) => (
              <div key={reward.id} className="flex items-center justify-between py-3 border-b last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    reward.type === 'staking' ? 'bg-blue-500/10' :
                    reward.type === 'referral' ? 'bg-green-500/10' :
                    reward.type === 'badge' ? 'bg-purple-500/10' : 'bg-yellow-500/10'
                  }`}>
                    {reward.type === 'staking' && <Lock className="h-4 w-4 text-blue-500" />}
                    {reward.type === 'referral' && <Gift className="h-4 w-4 text-green-500" />}
                    {reward.type === 'badge' && <Award className="h-4 w-4 text-purple-500" />}
                    {reward.type === 'activity' && <Zap className="h-4 w-4 text-yellow-500" />}
                  </div>
                  <div>
                    <p className="font-medium capitalize">{reward.type} reward</p>
                    <p className="text-sm text-muted-foreground">{reward.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-green-500">+{reward.amount} QCX</span>
                  {reward.status === 'claimed' ? (
                    <Badge variant="outline">Begyűjtve</Badge>
                  ) : (
                    <Button size="sm">Begyűjtés</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Button variant="outline" className="w-full mt-4">
            Összes megtekintése
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default TokenRewards;