import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  GitBranch,
  Vote,
  CheckCircle,
  Clock,
  ArrowRight,
  Users,
  Calendar,
  Target,
  Zap,
  MessageSquare,
  ThumbsUp,
  ExternalLink,
  TrendingUp,
  Star,
  AlertCircle,
  Coins,
  DollarSign,
} from 'lucide-react';

interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  status: 'proposed' | 'approved' | 'in_progress' | 'completed' | 'rejected';
  source: 'dao' | 'team' | 'community';
  proposalId?: string;
  votesFor?: number;
  votesAgainst?: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: 'feature' | 'improvement' | 'security' | 'governance' | 'integration';
  estimatedCompletion?: string;
  assignedTeam?: string;
  progress?: number;
  comments: number;
  upvotes: number;
  // Milestone payout trigger fields (NEW)
  treasuryAllocation?: number;
  milestones?: {
    id: string;
    name: string;
    percentage: number;
    payoutAmount: number;
    status: 'pending' | 'completed' | 'paid';
    completedAt?: string;
    paidAt?: string;
    txHash?: string;
  }[];
  totalPaid?: number;
}

const mockRoadmapItems: RoadmapItem[] = [
  {
    id: '1',
    title: 'Diamond Partner Badge bevezetése',
    description: 'Új tier a top 1% affiliate-eknek exkluzív előnyökkel és 15x multiplierrel.',
    status: 'approved',
    source: 'dao',
    proposalId: 'PROP-002',
    votesFor: 890,
    votesAgainst: 120,
    priority: 'high',
    category: 'feature',
    estimatedCompletion: '2024 Q1',
    assignedTeam: 'Product',
    progress: 65,
    comments: 24,
    upvotes: 156,
    // Milestone payout data
    treasuryAllocation: 5000,
    totalPaid: 2500,
    milestones: [
      { id: 'm1', name: 'Design Complete', percentage: 25, payoutAmount: 1250, status: 'paid', completedAt: '2024-01-10', paidAt: '2024-01-11', txHash: '0xabc123...' },
      { id: 'm2', name: 'Backend Implementation', percentage: 25, payoutAmount: 1250, status: 'paid', completedAt: '2024-01-18', paidAt: '2024-01-19', txHash: '0xdef456...' },
      { id: 'm3', name: 'Frontend Integration', percentage: 25, payoutAmount: 1250, status: 'pending' },
      { id: 'm4', name: 'Testing & Launch', percentage: 25, payoutAmount: 1250, status: 'pending' },
    ],
  },
  {
    id: '2',
    title: 'Multi-chain payout támogatás',
    description: 'Arbitrum és Optimism chain hozzáadása a kifizetési lehetőségekhez.',
    status: 'in_progress',
    source: 'community',
    priority: 'medium',
    category: 'integration',
    estimatedCompletion: '2024 Q1',
    assignedTeam: 'Engineering',
    progress: 40,
    comments: 18,
    upvotes: 89,
  },
  {
    id: '3',
    title: 'Signup jutalék növelése 200 Ft-ra',
    description: 'A regisztrációs jutalék emelése 150 Ft-ról 200 Ft-ra.',
    status: 'proposed',
    source: 'dao',
    proposalId: 'PROP-001',
    votesFor: 1250,
    votesAgainst: 340,
    priority: 'high',
    category: 'governance',
    comments: 42,
    upvotes: 234,
  },
  {
    id: '4',
    title: 'Automatic fraud detection ML model',
    description: 'Gépi tanulás alapú fraud detekció implementálása.',
    status: 'completed',
    source: 'team',
    priority: 'critical',
    category: 'security',
    estimatedCompletion: '2024 Q1',
    assignedTeam: 'Security',
    progress: 100,
    comments: 8,
    upvotes: 312,
  },
  {
    id: '5',
    title: 'Referral link analytics dashboard',
    description: 'Részletes analitika minden referral linkhez: kattintások, konverziók, geografikus adatok.',
    status: 'approved',
    source: 'community',
    priority: 'medium',
    category: 'feature',
    estimatedCompletion: '2024 Q2',
    assignedTeam: 'Product',
    progress: 15,
    comments: 31,
    upvotes: 178,
  },
  {
    id: '6',
    title: 'IP limit növelése 5-re',
    description: 'A regisztrációs IP limit emelése 3-ról 5-re.',
    status: 'rejected',
    source: 'dao',
    proposalId: 'PROP-004',
    votesFor: 450,
    votesAgainst: 1200,
    priority: 'low',
    category: 'security',
    comments: 56,
    upvotes: 34,
  },
];

const statusConfig = {
  proposed: { label: 'Javasolva', color: 'bg-yellow-500', icon: Vote },
  approved: { label: 'Jóváhagyva', color: 'bg-blue-500', icon: CheckCircle },
  in_progress: { label: 'Folyamatban', color: 'bg-purple-500', icon: Zap },
  completed: { label: 'Kész', color: 'bg-green-500', icon: CheckCircle },
  rejected: { label: 'Elutasítva', color: 'bg-red-500', icon: AlertCircle },
};

const priorityConfig = {
  low: { label: 'Alacsony', color: 'bg-slate-400' },
  medium: { label: 'Közepes', color: 'bg-blue-400' },
  high: { label: 'Magas', color: 'bg-orange-500' },
  critical: { label: 'Kritikus', color: 'bg-red-500' },
};

const categoryConfig = {
  feature: { label: 'Funkció', icon: Star },
  improvement: { label: 'Fejlesztés', icon: TrendingUp },
  security: { label: 'Biztonság', icon: AlertCircle },
  governance: { label: 'Governance', icon: Vote },
  integration: { label: 'Integráció', icon: GitBranch },
};

const GovernanceRoadmap = () => {
  const [filter, setFilter] = useState<'all' | 'dao' | 'community' | 'team'>('all');

  const filteredItems = mockRoadmapItems.filter(item => 
    filter === 'all' || item.source === filter
  );

  const getStatusItems = (status: RoadmapItem['status']) => 
    filteredItems.filter(item => item.status === status);

  const RoadmapCard = ({ item }: { item: RoadmapItem }) => {
    const StatusIcon = statusConfig[item.status].icon;
    const CategoryIcon = categoryConfig[item.category].icon;

    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={priorityConfig[item.priority].color} variant="secondary">
                  {priorityConfig[item.priority].label}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <CategoryIcon className="h-3 w-3" />
                  {categoryConfig[item.category].label}
                </Badge>
                {item.source === 'dao' && item.proposalId && (
                  <Badge variant="outline" className="bg-purple-500/10">
                    {item.proposalId}
                  </Badge>
                )}
              </div>
              
              <h4 className="font-semibold mb-1">{item.title}</h4>
              <p className="text-sm text-muted-foreground mb-3">{item.description}</p>

              {item.progress !== undefined && item.progress < 100 && (
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Haladás</span>
                    <span>{item.progress}%</span>
                  </div>
                  <Progress value={item.progress} className="h-2" />
                </div>
              )}

              {item.votesFor !== undefined && (
                <div className="flex items-center gap-4 text-sm mb-3">
                  <span className="text-green-600 dark:text-green-400">👍 {item.votesFor}</span>
                  <span className="text-red-600 dark:text-red-400">👎 {item.votesAgainst}</span>
                </div>
              )}

              {/* Milestone Payout Section (NEW) */}
              {item.milestones && item.milestones.length > 0 && (
                <div className="mb-3 p-3 rounded-lg bg-muted/50 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Coins className="h-4 w-4 text-primary" />
                      Treasury: ${item.treasuryAllocation?.toLocaleString()}
                    </div>
                    <Badge variant="outline" className="text-xs">
                      ${item.totalPaid?.toLocaleString() || 0} kifizetve
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    {item.milestones.map((milestone) => (
                      <div key={milestone.id} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          {milestone.status === 'paid' ? (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          ) : milestone.status === 'completed' ? (
                            <Clock className="h-3 w-3 text-yellow-500" />
                          ) : (
                            <div className="h-3 w-3 rounded-full border border-muted-foreground/30" />
                          )}
                          <span className={milestone.status === 'paid' ? 'line-through text-muted-foreground' : ''}>
                            {milestone.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">${milestone.payoutAmount}</span>
                          {milestone.txHash && (
                            <Button variant="ghost" size="icon" className="h-4 w-4 p-0">
                              <ExternalLink className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                {item.estimatedCompletion && (
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {item.estimatedCompletion}
                  </div>
                )}
                {item.assignedTeam && (
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {item.assignedTeam}
                  </div>
                )}
                {item.treasuryAllocation && (
                  <div className="flex items-center gap-1 text-primary">
                    <DollarSign className="h-3 w-3" />
                    {item.treasuryAllocation.toLocaleString()}
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  {item.comments}
                </div>
                <div className="flex items-center gap-1">
                  <ThumbsUp className="h-3 w-3" />
                  {item.upvotes}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className={`p-2 rounded-full ${statusConfig[item.status].color}`}>
                <StatusIcon className="h-4 w-4 text-white" />
              </div>
              {item.source === 'dao' && (
                <Button variant="ghost" size="icon">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Közösségi Roadmap</h1>
          <p className="text-muted-foreground">DAO javaslatok → Fejlesztési backlog automatikus binding</p>
        </div>
        <Button>
          <Vote className="h-4 w-4 mr-2" />
          Új javaslat
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-3xl font-bold text-yellow-500">{getStatusItems('proposed').length}</p>
            <p className="text-xs text-muted-foreground">Javasolva</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-3xl font-bold text-blue-500">{getStatusItems('approved').length}</p>
            <p className="text-xs text-muted-foreground">Jóváhagyva</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-3xl font-bold text-purple-500">{getStatusItems('in_progress').length}</p>
            <p className="text-xs text-muted-foreground">Folyamatban</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-3xl font-bold text-green-500">{getStatusItems('completed').length}</p>
            <p className="text-xs text-muted-foreground">Kész</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-3xl font-bold text-red-500">{getStatusItems('rejected').length}</p>
            <p className="text-xs text-muted-foreground">Elutasítva</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList>
          <TabsTrigger value="all">Összes</TabsTrigger>
          <TabsTrigger value="dao">DAO Javaslatok</TabsTrigger>
          <TabsTrigger value="community">Közösségi</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Kanban-style Board */}
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Proposed */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${statusConfig.proposed.color}`} />
            <h3 className="font-semibold">Javasolva</h3>
            <Badge variant="outline">{getStatusItems('proposed').length}</Badge>
          </div>
          {getStatusItems('proposed').map(item => (
            <RoadmapCard key={item.id} item={item} />
          ))}
        </div>

        {/* Approved */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${statusConfig.approved.color}`} />
            <h3 className="font-semibold">Jóváhagyva</h3>
            <Badge variant="outline">{getStatusItems('approved').length}</Badge>
          </div>
          {getStatusItems('approved').map(item => (
            <RoadmapCard key={item.id} item={item} />
          ))}
        </div>

        {/* In Progress */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${statusConfig.in_progress.color}`} />
            <h3 className="font-semibold">Folyamatban</h3>
            <Badge variant="outline">{getStatusItems('in_progress').length}</Badge>
          </div>
          {getStatusItems('in_progress').map(item => (
            <RoadmapCard key={item.id} item={item} />
          ))}
        </div>

        {/* Completed */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${statusConfig.completed.color}`} />
            <h3 className="font-semibold">Kész</h3>
            <Badge variant="outline">{getStatusItems('completed').length}</Badge>
          </div>
          {getStatusItems('completed').map(item => (
            <RoadmapCard key={item.id} item={item} />
          ))}
        </div>
      </div>

      {/* DAO Binding Info */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-500/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            Governance → Roadmap Binding
          </CardTitle>
          <CardDescription>
            Minden elfogadott DAO proposal automatikusan bekerül a fejlesztési backlogba
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Vote className="h-5 w-5 text-purple-500" />
              <span>DAO Proposal</span>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>Quorum elérve</span>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-500" />
              <span>Backlog entry</span>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              <span>Fejlesztés</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GovernanceRoadmap;
