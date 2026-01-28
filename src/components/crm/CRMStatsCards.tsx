import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, Target, TrendingUp, Activity, DollarSign, UserPlus 
} from 'lucide-react';
import { useCRM } from '@/hooks/useCRM';
import { formatCurrency } from '@/utils/export/formatters';

interface CRMStatsCardsProps {
  organizationId?: string;
}

export const CRMStatsCards = ({ organizationId }: CRMStatsCardsProps) => {
  const { crmStats } = useCRM(organizationId);

  const stats = [
    {
      title: 'Összes Kapcsolat',
      value: crmStats.totalContacts,
      icon: Users,
      description: 'Nyilvántartott kapcsolatok',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Aktív Leadek',
      value: crmStats.activeLeads,
      icon: UserPlus,
      description: 'Követésre váró érdeklődők',
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Nyitott Dealek',
      value: crmStats.openDeals,
      icon: Target,
      description: 'Folyamatban lévő ügyletek',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30',
    },
    {
      title: 'Pipeline Érték',
      value: formatCurrency(crmStats.pipelineValue, 'HUF'),
      icon: DollarSign,
      description: 'Összesített deal érték',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {stat.title}
            </CardTitle>
            <div className={`rounded-full p-2 ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CRMStatsCards;
