import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Vote, 
  FileText, 
  Clock, 
  CheckCircle,
  XCircle,
  Coins,
  Shield,
  Users,
  TrendingUp,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  Timer
} from 'lucide-react';

// Mock data - replace with real data from Supabase
const mockProposals = [
  {
    id: 1,
    title: 'Signup jutalék emelése 200 Ft-ra',
    description: 'Javasoljuk a regisztrációs jutalék emelését 150 Ft-ról 200 Ft-ra az aktívabb közösségi növekedés érdekében.',
    type: 'parameter_change',
    status: 'active',
    proposer: 'TopAffiliate',
    votesFor: 1250,
    votesAgainst: 340,
    quorum: 2000,
    endDate: '2024-02-01',
    createdAt: '2024-01-15'
  },
  {
    id: 2,
    title: 'Új badge: "Diamond Partner"',
    description: 'Új tier létrehozása a top 1% affiliate-eknek, exkluzív előnyökkel és 15x multiplierrel.',
    type: 'feature',
    status: 'active',
    proposer: 'ProPartner',
    votesFor: 890,
    votesAgainst: 120,
    quorum: 2000,
    endDate: '2024-02-05',
    createdAt: '2024-01-18'
  },
  {
    id: 3,
    title: 'Treasury allokáció: Marketing',
    description: '5000 EUR allokálása közösségi marketing kampányra Q1-ben.',
    type: 'treasury',
    status: 'passed',
    proposer: 'GrowthMaster',
    votesFor: 2100,
    votesAgainst: 180,
    quorum: 2000,
    endDate: '2024-01-10',
    executionTxHash: '0x1234...5678',
    createdAt: '2024-01-01'
  },
  {
    id: 4,
    title: 'Fraud prevention: IP limit emelése',
    description: 'Az IP alapú regisztrációs limit emelése 3-ról 5-re.',
    type: 'security',
    status: 'rejected',
    proposer: 'SecurityPro',
    votesFor: 450,
    votesAgainst: 1200,
    quorum: 2000,
    endDate: '2024-01-08',
    createdAt: '2023-12-28'
  }
];

const mockTreasury = {
  totalBalance: 125000,
  allocatedThisMonth: 15000,
  pendingAllocations: 5000,
  currency: 'EUR'
};

const mockVotingPower = {
  total: 1250,
  fromEarnings: 800,
  fromBadges: 300,
  fromLongevity: 150,
  rank: 'Top 10%'
};

const DAOGovernance = () => {
  const [activeTab, setActiveTab] = useState('proposals');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-blue-500">Aktív</Badge>;
      case 'passed':
        return <Badge className="bg-green-500">Elfogadva</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500">Elutasítva</Badge>;
      case 'pending':
        return <Badge variant="outline">Függőben</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'parameter_change':
        return <TrendingUp className="h-5 w-5 text-blue-500" />;
      case 'feature':
        return <FileText className="h-5 w-5 text-purple-500" />;
      case 'treasury':
        return <Coins className="h-5 w-5 text-yellow-500" />;
      case 'security':
        return <Shield className="h-5 w-5 text-red-500" />;
      default:
        return <FileText className="h-5 w-5" />;
    }
  };

  const calculateProgress = (votesFor: number, votesAgainst: number) => {
    const total = votesFor + votesAgainst;
    return total > 0 ? (votesFor / total) * 100 : 50;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">DAO Governance</h1>
          <p className="text-muted-foreground">Szavazz a közösség jövőjéről</p>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />
          Új javaslat
        </Button>
      </div>

      {/* Voting Power & Treasury Overview */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Vote className="h-5 w-5" />
              Szavazati erőd
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold mb-4">{mockVotingPower.total.toLocaleString()}</div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Bevételből:</span>
                <span className="font-medium">{mockVotingPower.fromEarnings}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Badge-ekből:</span>
                <span className="font-medium">{mockVotingPower.fromBadges}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tagsági időből:</span>
                <span className="font-medium">{mockVotingPower.fromLongevity}</span>
              </div>
            </div>
            <Badge className="mt-4">{mockVotingPower.rank}</Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5" />
              Közösségi Treasury
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold mb-4">
              {mockTreasury.totalBalance.toLocaleString()} {mockTreasury.currency}
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Allokálva (hó):</span>
                <span className="font-medium">{mockTreasury.allocatedThisMonth.toLocaleString()} EUR</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Függő allokációk:</span>
                <span className="font-medium">{mockTreasury.pendingAllocations.toLocaleString()} EUR</span>
              </div>
            </div>
            <Button variant="outline" className="mt-4 w-full">
              Treasury részletek
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Proposals */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="proposals">Aktív javaslatok</TabsTrigger>
          <TabsTrigger value="history">Korábbi szavazások</TabsTrigger>
          <TabsTrigger value="my-votes">Szavazataim</TabsTrigger>
        </TabsList>

        <TabsContent value="proposals" className="space-y-4 mt-4">
          {mockProposals.filter(p => p.status === 'active').map((proposal) => (
            <Card key={proposal.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-muted">
                      {getTypeIcon(proposal.type)}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{proposal.title}</CardTitle>
                      <CardDescription className="mt-1">{proposal.description}</CardDescription>
                      <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{proposal.proposer}</span>
                        <span>•</span>
                        <Timer className="h-4 w-4" />
                        <span>Lejár: {proposal.endDate}</span>
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(proposal.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Voting Progress */}
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-green-500 flex items-center gap-1">
                        <ThumbsUp className="h-4 w-4" />
                        {proposal.votesFor.toLocaleString()} igen
                      </span>
                      <span className="text-red-500 flex items-center gap-1">
                        {proposal.votesAgainst.toLocaleString()} nem
                        <ThumbsDown className="h-4 w-4" />
                      </span>
                    </div>
                    <Progress 
                      value={calculateProgress(proposal.votesFor, proposal.votesAgainst)} 
                      className="h-3"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>{Math.round(calculateProgress(proposal.votesFor, proposal.votesAgainst))}%</span>
                      <span>Quorum: {proposal.votesFor + proposal.votesAgainst}/{proposal.quorum}</span>
                    </div>
                  </div>

                  {/* Vote Buttons */}
                  <div className="flex gap-2">
                    <Button className="flex-1 bg-green-500 hover:bg-green-600">
                      <ThumbsUp className="h-4 w-4 mr-2" />
                      Igen ({mockVotingPower.total} VP)
                    </Button>
                    <Button variant="destructive" className="flex-1">
                      <ThumbsDown className="h-4 w-4 mr-2" />
                      Nem
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="history" className="space-y-4 mt-4">
          {mockProposals.filter(p => p.status !== 'active').map((proposal) => (
            <Card key={proposal.id} className="opacity-80">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-muted">
                      {getTypeIcon(proposal.type)}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{proposal.title}</CardTitle>
                      <CardDescription className="mt-1">{proposal.description}</CardDescription>
                    </div>
                  </div>
                  {getStatusBadge(proposal.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between text-sm">
                  <span className="text-green-500">{proposal.votesFor.toLocaleString()} igen</span>
                  <span className="text-red-500">{proposal.votesAgainst.toLocaleString()} nem</span>
                </div>
                {proposal.executionTxHash && (
                  <p className="text-xs text-muted-foreground mt-2">
                    TX: {proposal.executionTxHash}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="my-votes" className="mt-4">
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <Vote className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Még nem szavaztál egyetlen javaslatra sem.</p>
              <p className="text-sm mt-2">Használd a szavazati erődet a közösség formálására!</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DAOGovernance;