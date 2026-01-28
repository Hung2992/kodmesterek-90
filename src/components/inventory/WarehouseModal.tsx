import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useInventory } from '@/hooks/useInventory';

interface WarehouseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  warehouseId?: string | null;
  organizationId?: string;
}

export const WarehouseModal = ({ 
  open, 
  onOpenChange, 
  warehouseId,
  organizationId 
}: WarehouseModalProps) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [capacity, setCapacity] = useState('');
  const [isActive, setIsActive] = useState(true);

  const { warehouses, createWarehouse, updateWarehouse } = useInventory(organizationId);

  const editingWarehouse = warehouseId 
    ? warehouses.find(w => w.id === warehouseId) 
    : null;

  useEffect(() => {
    if (editingWarehouse) {
      setName(editingWarehouse.name);
      setAddress(editingWarehouse.address || '');
      setCapacity(editingWarehouse.capacity_units?.toString() || '');
      setIsActive(editingWarehouse.is_active ?? true);
    } else {
      setName('');
      setAddress('');
      setCapacity('');
      setIsActive(true);
    }
  }, [editingWarehouse, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const warehouseData = {
      name,
      address: address || null,
      capacity_units: capacity ? parseInt(capacity) : null,
      is_active: isActive,
      organization_id: organizationId,
    };

    if (warehouseId) {
      updateWarehouse.mutate({
        id: warehouseId,
        ...warehouseData,
      }, {
        onSuccess: () => onOpenChange(false),
      });
    } else {
      createWarehouse.mutate(warehouseData, {
        onSuccess: () => onOpenChange(false),
      });
    }
  };

  const isPending = createWarehouse.isPending || updateWarehouse.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {warehouseId ? 'Raktár szerkesztése' : 'Új raktár létrehozása'}
            </DialogTitle>
            <DialogDescription>
              Add meg a raktár adatait.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Raktár neve *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="pl. Központi raktár"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="address">Cím</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="pl. Budapest, Váci út 1."
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="capacity">Kapacitás (egység)</Label>
              <Input
                id="capacity"
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="pl. 1000"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="is-active">Aktív raktár</Label>
              <Switch
                id="is-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
            >
              Mégse
            </Button>
            <Button type="submit" disabled={!name || isPending}>
              {isPending ? 'Mentés...' : warehouseId ? 'Mentés' : 'Létrehozás'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default WarehouseModal;
