import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  ArrowDownRight, ArrowUpRight, RefreshCw, AlertTriangle 
} from 'lucide-react';
import { useInventory } from '@/hooks/useInventory';
import { formatDateTimeHU } from '@/utils/dateUtils';
import { Skeleton } from '@/components/ui/skeleton';

interface MovementsListProps {
  organizationId?: string;
}

const movementTypeIcons: Record<string, typeof ArrowDownRight> = {
  in: ArrowDownRight,
  out: ArrowUpRight,
  transfer: RefreshCw,
  adjustment: AlertTriangle,
  return: ArrowDownRight,
};

const movementTypeLabels: Record<string, string> = {
  in: 'Bevételezés',
  out: 'Kiadás',
  transfer: 'Átmozgatás',
  adjustment: 'Korrekció',
  return: 'Visszáru',
};

const movementTypeVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  in: 'default',
  out: 'destructive',
  transfer: 'secondary',
  adjustment: 'outline',
  return: 'secondary',
};

export const MovementsList = ({ organizationId }: MovementsListProps) => {
  const { movements, movementsLoading } = useInventory(organizationId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Készletmozgások</CardTitle>
        <CardDescription>
          Legutóbbi be- és kiszállítások
        </CardDescription>
      </CardHeader>
      <CardContent>
        {movementsLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dátum</TableHead>
                <TableHead>Típus</TableHead>
                <TableHead>Termék</TableHead>
                <TableHead>Raktár</TableHead>
                <TableHead>Mennyiség</TableHead>
                <TableHead>Megjegyzés</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    Nincs készletmozgás
                  </TableCell>
                </TableRow>
              ) : (
                movements.slice(0, 20).map((movement) => {
                  const Icon = movementTypeIcons[movement.movement_type] || ArrowDownRight;
                  return (
                    <TableRow key={movement.id}>
                      <TableCell>
                        {movement.created_at ? formatDateTimeHU(movement.created_at) : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={movementTypeVariants[movement.movement_type]}>
                          <Icon className="mr-1 h-3 w-3" />
                          {movementTypeLabels[movement.movement_type] || movement.movement_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {(movement as any).inventory_products?.name || movement.product_id}
                      </TableCell>
                      <TableCell>
                        {(movement as any).warehouses?.name || movement.warehouse_id}
                      </TableCell>
                      <TableCell className="font-medium">
                        {movement.movement_type === 'out' ? '-' : '+'}{movement.quantity}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {movement.notes || '-'}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default MovementsList;
