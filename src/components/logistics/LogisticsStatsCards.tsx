import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Truck, Package, Clock, CheckCircle2, AlertTriangle, MapPin 
} from 'lucide-react';
import { useLogistics } from '@/hooks/useLogistics';

interface LogisticsStatsCardsProps {
  organizationId?: string;
}

export const LogisticsStatsCards = ({ organizationId }: LogisticsStatsCardsProps) => {
  const { logisticsStats } = useLogistics(organizationId);

  const stats = [
    {
      title: 'Aktív Szállítmányok',
      value: logisticsStats.inTransitShipments,
      icon: Truck,
      description: 'Úton lévő csomagok',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Kézbesítve Ma',
      value: logisticsStats.deliveredToday,
      icon: CheckCircle2,
      description: 'Sikeresen kézbesítve',
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Függőben',
      value: logisticsStats.pendingShipments,
      icon: Clock,
      description: 'Felvételre vár',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    },
    {
      title: 'Problémás',
      value: logisticsStats.failedShipments,
      icon: AlertTriangle,
      description: 'Sikertelen kézbesítés',
      color: 'text-red-600',
      bgColor: 'bg-red-100 dark:bg-red-900/30',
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

export default LogisticsStatsCards;
