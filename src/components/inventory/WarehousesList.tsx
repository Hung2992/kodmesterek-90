import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Warehouse as WarehouseIcon, Plus, Edit, MapPin 
} from 'lucide-react';
import { useInventory } from '@/hooks/useInventory';
import { Skeleton } from '@/components/ui/skeleton';
import { WarehouseModal } from './WarehouseModal';

interface WarehousesListProps {
  organizationId?: string;
}

export const WarehousesList = ({ organizationId }: WarehousesListProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<string | null>(null);
  const { warehouses, warehousesLoading } = useInventory(organizationId);

  const handleEdit = (warehouseId: string) => {
    setEditingWarehouse(warehouseId);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingWarehouse(null);
    setIsModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <WarehouseIcon className="h-5 w-5" />
                Raktárak
              </CardTitle>
              <CardDescription>
                Raktárhelyek és tárolóhelyek kezelése
              </CardDescription>
            </div>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Új raktár
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {warehousesLoading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {warehouses.length === 0 ? (
                <p className="col-span-full text-center text-muted-foreground py-8">
                  Nincs még raktár létrehozva
                </p>
              ) : (
                warehouses.map((warehouse) => (
                  <Card key={warehouse.id} className="relative">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base">{warehouse.name}</CardTitle>
                        <Badge variant={warehouse.is_active ? 'default' : 'secondary'}>
                          {warehouse.is_active ? 'Aktív' : 'Inaktív'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {warehouse.address && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <MapPin className="h-4 w-4" />
                          <span className="truncate">{warehouse.address}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-sm text-muted-foreground">
                          Kapacitás: {warehouse.capacity_units || 'N/A'}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(warehouse.id)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <WarehouseModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        warehouseId={editingWarehouse}
        organizationId={organizationId}
      />
    </>
  );
};

export default WarehousesList;
