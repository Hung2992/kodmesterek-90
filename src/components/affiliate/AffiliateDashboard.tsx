import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  Coins, 
  TrendingUp, 
  Clock,
  CheckCircle,
  Copy,
  ExternalLink,
  Trophy,
  Gift,
  Wallet,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

// Mock data - replace with real data from Supabase
const mockStats = {
  totalEarnings: 12450,
  pendingEarnings: 2340,
  approvedEarnings: 8750,
  paidEarnings: 1360,
  totalReferrals: 47,
  activeReferrals: 32,
  conversionRate: 68,
  referralCode: 'KVANTOM-JOHN-2024'
};

const mockEarningsHistory = [
  { id: 1, type: 'signup', company: 'TechCorp Kft.', amount: 150, status: 'paid', date: '2024-01-15' },
  { id: 2, type: 'recurring', company: 'Digital Solutions', amount: 75, status: 'approved', date: '2024-01-10' },
  { id: 3, type: 'signup', company: 'StartUp Hub', amount: 150, status: 'pending', date: '2024-01-08' },
  { id: 4, type: 'recurring', company: 'WebDev Agency', amount: 75, status: 'approved', date: '2024-01-05' },
  { id: 5, type: 'signup', company: 'CloudTech Zrt.', amount: 150, status: 'paid', date: '2024-01-01' },
];

const mockLeaderboard = [
  { rank: 1, name: 'TopAffiliate', earnings: 45200, referrals: 156, badge: 'Gold' },
  { rank: 2, name: 'ProPartner', earnings: 32100, referrals: 98, badge: 'Gold' },
  { rank: 3, name: 'GrowthMaster', earnings: 28500, referrals: 87, badge: 'Silver' },
  { rank: 4, name: 'You', earnings: 12450, referrals: 47, badge: 'Bronze', isCurrentUser: true },
  { rank: 5, name: 'NetworkPro', earnings: 11200, referrals: 42, badge: 'Bronze' },
];

const AffiliateDashboard = () => {
  const copyReferralCode = () => {
    navigator.clipboard.writeText(`https://kvantom.app/ref/${mockStats.referralCode}`);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-500">Kifizetve</Badge>;
      case 'approved':
        return <Badge className="bg-blue-500">Jóváhagyva</Badge>;
      case 'pending':
        return <Badge variant="outline">Függőben</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'Gold': return 'bg-yellow-500';
      case 'Silver': return 'bg-slate-400';
      case 'Bronze': return 'bg-amber-600';
      default: return 'bg-muted';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Affiliate Dashboard</h1>
          <p className="text-muted-foreground">Kezeld az ajánlásaidat és kövesd a bevételeidet</p>
        </div>
        <Button>
          <Wallet className="h-4 w-4 mr-2" />
          Kifizetés kérése
        </Button>
      </div>

      {/* Referral Code Card */}
      <Card className="bg-gradient-to-r from-orange-500/10 to-purple-500/10 border-primary/20">
        <CardContent className="py-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">A te referral kódod</p>
              <p className="text-2xl font-mono font-bold">{mockStats.referralCode}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={copyReferralCode}>
                <Copy className="h-4 w-4 mr-2" />
                Másolás
              </Button>
              <Button>
                <ExternalLink className="h-4 w-4 mr-2" />
                Megosztás
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Coins className="h-4 w-4" />
              Összes bevétel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalEarnings.toLocaleString()} Ft</div>
            <div className="flex items-center text-sm text-green-500 mt-1">
              <ArrowUpRight className="h-4 w-4" />
              +12% az elmúlt hónaphoz
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Függőben
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.pendingEarnings.toLocaleString()} Ft</div>
            <p className="text-xs text-muted-foreground mt-1">Jóváhagyásra vár</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Jóváhagyva
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.approvedEarnings.toLocaleString()} Ft</div>
            <p className="text-xs text-muted-foreground mt-1">Kifizetésre kész</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="h-4 w-4" />
              Referralok
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalReferrals}</div>
            <div className="flex items-center gap-2 mt-1">
              <Progress value={mockStats.conversionRate} className="h-2 flex-1" />
              <span className="text-xs text-muted-foreground">{mockStats.conversionRate}%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Earnings History */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Bevétel történet
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockEarningsHistory.map((earning) => (
                <div key={earning.id} className="flex items-center justify-between py-3 border-b last:border-0">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${earning.type === 'signup' ? 'bg-green-500/10' : 'bg-blue-500/10'}`}>
                      {earning.type === 'signup' ? (
                        <Gift className={`h-5 w-5 ${earning.type === 'signup' ? 'text-green-500' : 'text-blue-500'}`} />
                      ) : (
                        <TrendingUp className="h-5 w-5 text-blue-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{earning.company}</p>
                      <p className="text-sm text-muted-foreground">
                        {earning.type === 'signup' ? 'Regisztráció' : 'Ismétlődő'} • {earning.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {getStatusBadge(earning.status)}
                    <span className="font-semibold text-green-500">+{earning.amount} Ft</span>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              Összes tranzakció megtekintése
            </Button>
          </CardContent>
        </Card>

        {/* Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Ranglista
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockLeaderboard.map((user) => (
                <div 
                  key={user.rank} 
                  className={`flex items-center gap-3 p-3 rounded-lg ${user.isCurrentUser ? 'bg-primary/10 border border-primary/20' : 'bg-muted/50'}`}
                >
                  <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center font-bold text-sm">
                    {user.rank}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{user.name}</span>
                      <div className={`w-3 h-3 rounded-full ${getBadgeColor(user.badge)}`} />
                    </div>
                    <p className="text-xs text-muted-foreground">{user.referrals} ajánlás</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{user.earnings.toLocaleString()} Ft</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-green-500/10">
                <ArrowUpRight className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Mai bevétel</p>
                <p className="text-xl font-bold">+450 Ft</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Users className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Heti új referral</p>
                <p className="text-xl font-bold">+5</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <TrendingUp className="h-6 w-6 text-purple-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Következő kifizetés</p>
                <p className="text-xl font-bold">8,750 Ft</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AffiliateDashboard;