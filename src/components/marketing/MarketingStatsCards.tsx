import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Mail, Send, Eye, MousePointer, Users, TrendingUp 
} from 'lucide-react';
import { useMarketing } from '@/hooks/useMarketing';

interface MarketingStatsCardsProps {
  organizationId?: string;
}

export const MarketingStatsCards = ({ organizationId }: MarketingStatsCardsProps) => {
  const { marketingStats } = useMarketing(organizationId);

  const stats = [
    {
      title: 'Összes Kampány',
      value: marketingStats.totalCampaigns,
      icon: Mail,
      description: 'Létrehozott kampányok',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Elküldött',
      value: marketingStats.sentCampaigns,
      icon: Send,
      description: 'Befejezett kampányok',
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Átlag Megnyitás',
      value: `${marketingStats.avgOpenRate.toFixed(1)}%`,
      icon: Eye,
      description: 'Open rate',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30',
    },
    {
      title: 'Átlag Kattintás',
      value: `${marketingStats.avgClickRate.toFixed(1)}%`,
      icon: MousePointer,
      description: 'Click rate',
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

export default MarketingStatsCards;
