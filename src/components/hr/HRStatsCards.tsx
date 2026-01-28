import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Clock, Users, Palmtree, TrendingUp, Calendar, Activity 
} from 'lucide-react';
import { useHR } from '@/hooks/useHR';
import { Skeleton } from '@/components/ui/skeleton';

interface HRStatsCardsProps {
  organizationId?: string;
}

export const HRStatsCards = ({ organizationId }: HRStatsCardsProps) => {
  const { hrStats, timeEntries } = useHR(organizationId);

  // Calculate additional stats from data
  const todayActiveWorkers = timeEntries.filter(e => 
    e.start_time && !e.end_time && 
    e.date === new Date().toISOString().split('T')[0]
  ).length;

  const averageHoursThisMonth = timeEntries.length > 0
    ? timeEntries.reduce((sum, e) => sum + (Number(e.total_hours) || 0), 0) / timeEntries.length
    : 0;

  const stats = [
    {
      title: 'Mai Aktív Munkavégzők',
      value: todayActiveWorkers,
      icon: Users,
      description: 'Jelenleg dolgoznak',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Függő Szabadságkérelmek',
      value: hrStats.pendingLeaveRequests,
      icon: Palmtree,
      description: 'Elbírálásra vár',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    },
    {
      title: 'Havi Munkaidő Átlag',
      value: `${averageHoursThisMonth.toFixed(1)} óra`,
      icon: Clock,
      description: 'Munkavállaló/hó',
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Aktív Értékelések',
      value: hrStats.activeReviews,
      icon: TrendingUp,
      description: 'Folyamatban lévő',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30',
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

export default HRStatsCards;
