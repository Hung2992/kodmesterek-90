import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Package, Warehouse, AlertTriangle, ArrowUpDown, TrendingUp 
} from 'lucide-react';
import { useInventory } from '@/hooks/useInventory';

interface InventoryStatsCardsProps {
  organizationId?: string;
}

export const InventoryStatsCards = ({ organizationId }: InventoryStatsCardsProps) => {
  const { inventoryStats } = useInventory(organizationId);

  const stats = [
    {
      title: 'Összes Termék',
      value: inventoryStats.totalProducts,
      icon: Package,
      description: 'Nyilvántartott termékek',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Aktív Raktárak',
      value: inventoryStats.totalWarehouses,
      icon: Warehouse,
      description: 'Működő raktárhelyek',
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Alacsony Készlet',
      value: inventoryStats.lowStockProducts,
      icon: AlertTriangle,
      description: 'Újratöltés szükséges',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    },
    {
      title: 'Mai Mozgások',
      value: inventoryStats.totalMovementsToday,
      icon: ArrowUpDown,
      description: 'Be- és kiszállítások',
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

export default InventoryStatsCards;
