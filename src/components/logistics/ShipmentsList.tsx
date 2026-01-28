import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Truck, Package, MapPin, Clock 
} from 'lucide-react';
import { useLogistics } from '@/hooks/useLogistics';
import { formatDateTimeHU, formatRelativeTime } from '@/utils/dateUtils';
import { Skeleton } from '@/components/ui/skeleton';

interface ShipmentsListProps {
  organizationId?: string;
  onEdit?: (shipmentId: string) => void;
}

const statusLabels: Record<string, string> = {
  pending: 'Függőben',
  picked_up: 'Felvéve',
  in_transit: 'Úton',
  out_for_delivery: 'Kiszállítás alatt',
  delivered: 'Kézbesítve',
  failed: 'Sikertelen',
  returned: 'Visszaküldve',
};

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  picked_up: 'secondary',
  in_transit: 'default',
  out_for_delivery: 'default',
  delivered: 'secondary',
  failed: 'destructive',
  returned: 'outline',
};

export const ShipmentsList = ({ organizationId, onEdit }: ShipmentsListProps) => {
  const { shipments, shipmentsLoading } = useLogistics(organizationId);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5" />
          Szállítmányok
        </CardTitle>
        <CardDescription>
          Aktív és lezárt szállítmányok követése
        </CardDescription>
      </CardHeader>
      <CardContent>
        {shipmentsLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Követési szám</TableHead>
                <TableHead>Címzett</TableHead>
                <TableHead>Cél</TableHead>
                <TableHead>Futár</TableHead>
                <TableHead>Státusz</TableHead>
                <TableHead>Utolsó frissítés</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shipments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    Nincs szállítmány
                  </TableCell>
                </TableRow>
              ) : (
                shipments.map((shipment) => (
                  <TableRow 
                    key={shipment.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => onEdit?.(shipment.id)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="font-mono text-sm">{shipment.tracking_number}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{shipment.recipient_name}</p>
                        <p className="text-xs text-muted-foreground">{shipment.recipient_phone}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm truncate max-w-[150px]">
                          {shipment.destination_city}, {shipment.destination_country}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{shipment.carrier || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariants[shipment.status || 'pending']}>
                        {statusLabels[shipment.status || 'pending']}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {shipment.updated_at 
                          ? formatRelativeTime(shipment.updated_at)
                          : '-'
                        }
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default ShipmentsList;
