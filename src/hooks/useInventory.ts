/**
 * useInventory - Hook for Inventory & Warehouse module operations
 * 
 * Manages warehouses, products, stock levels, and inventory movements
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

// Types from Supabase
type Warehouse = Database['public']['Tables']['warehouses']['Row'];
type WarehouseInsert = Database['public']['Tables']['warehouses']['Insert'];
type InventoryProduct = Database['public']['Tables']['inventory_products']['Row'];
type InventoryProductInsert = Database['public']['Tables']['inventory_products']['Insert'];
type InventoryStock = Database['public']['Tables']['inventory_stock']['Row'];
type InventoryMovement = Database['public']['Tables']['inventory_movements']['Row'];
type InventoryMovementInsert = Database['public']['Tables']['inventory_movements']['Insert'];

// Re-export types
export type { Warehouse, InventoryProduct, InventoryStock, InventoryMovement };

// Extended types with joins
export interface InventoryStockWithRelations extends InventoryStock {
  product?: InventoryProduct | null;
  warehouse?: Warehouse | null;
}

export interface InventoryMovementWithRelations extends InventoryMovement {
  product?: InventoryProduct | null;
}

// Hook
export const useInventory = (organizationId?: string) => {
  const queryClient = useQueryClient();

  // Warehouses
  const warehousesQuery = useQuery({
    queryKey: ['warehouses', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('warehouses')
        .select('*')
        .order('name');
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const createWarehouse = useMutation({
    mutationFn: async (warehouse: WarehouseInsert) => {
      const { data, error } = await supabase
        .from('warehouses')
        .insert(warehouse)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      toast.success('Raktár létrehozva!');
    },
  });

  const updateWarehouse = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Warehouse> & { id: string }) => {
      const { data, error } = await supabase
        .from('warehouses')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      toast.success('Raktár frissítve!');
    },
  });

  // Products
  const productsQuery = useQuery({
    queryKey: ['inventory-products', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('inventory_products')
        .select('*')
        .order('name');
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const createProduct = useMutation({
    mutationFn: async (product: InventoryProductInsert) => {
      const { data, error } = await supabase
        .from('inventory_products')
        .insert(product)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-products'] });
      toast.success('Termék létrehozva!');
    },
  });

  const updateProduct = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<InventoryProduct> & { id: string }) => {
      const { data, error } = await supabase
        .from('inventory_products')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-products'] });
      toast.success('Termék frissítve!');
    },
  });

  // Stock Levels
  const stockQuery = useQuery({
    queryKey: ['inventory-stock', organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('inventory_stock')
        .select(`
          *,
          product:inventory_products(*),
          warehouse:warehouses(*)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as unknown as InventoryStockWithRelations[];
    },
  });

  // Movements
  const movementsQuery = useQuery({
    queryKey: ['inventory-movements', organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('inventory_movements')
        .select(`
          *,
          product:inventory_products(*)
        `)
        .order('created_at', { ascending: false })
        .limit(100);
      
      if (error) throw error;
      return data as unknown as InventoryMovementWithRelations[];
    },
  });

  const createMovement = useMutation({
    mutationFn: async (movement: InventoryMovementInsert) => {
      const { data, error } = await supabase
        .from('inventory_movements')
        .insert(movement)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-stock'] });
      toast.success('Készletmozgás rögzítve!');
    },
  });

  // Stock In (bevételezés)
  const stockIn = useMutation({
    mutationFn: async ({ 
      productId, 
      warehouseId, 
      quantity, 
      userId,
      batchNumber,
      notes 
    }: { 
      productId: string;
      warehouseId: string;
      quantity: number;
      userId: string;
      batchNumber?: string;
      notes?: string;
    }) => {
      const movement: InventoryMovementInsert = {
        product_id: productId,
        warehouse_id: warehouseId,
        movement_type: 'in',
        quantity,
        batch_number: batchNumber,
        notes,
        performed_by: userId,
      };
      const { data, error } = await supabase
        .from('inventory_movements')
        .insert(movement)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-stock'] });
      toast.success('Bevételezés sikeres!');
    },
  });

  // Stock Out (kiadás)
  const stockOut = useMutation({
    mutationFn: async ({ 
      productId, 
      warehouseId, 
      quantity, 
      userId,
      reason,
      notes 
    }: { 
      productId: string;
      warehouseId: string;
      quantity: number;
      userId: string;
      reason?: string;
      notes?: string;
    }) => {
      const movement: InventoryMovementInsert = {
        product_id: productId,
        warehouse_id: warehouseId,
        movement_type: 'out',
        quantity,
        reason,
        notes,
        performed_by: userId,
      };
      const { data, error } = await supabase
        .from('inventory_movements')
        .insert(movement)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-stock'] });
      toast.success('Kiadás rögzítve!');
    },
  });

  // Transfer
  const transfer = useMutation({
    mutationFn: async ({ 
      productId, 
      fromWarehouseId,
      toWarehouseId, 
      quantity, 
      userId,
      notes 
    }: { 
      productId: string;
      fromWarehouseId: string;
      toWarehouseId: string;
      quantity: number;
      userId: string;
      notes?: string;
    }) => {
      const movement: InventoryMovementInsert = {
        product_id: productId,
        warehouse_id: fromWarehouseId,
        from_warehouse_id: fromWarehouseId,
        to_warehouse_id: toWarehouseId,
        movement_type: 'transfer',
        quantity,
        notes,
        performed_by: userId,
      };
      const { data, error } = await supabase
        .from('inventory_movements')
        .insert(movement)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-stock'] });
      toast.success('Raktárközi mozgatás sikeres!');
    },
  });

  // Stats
  const inventoryStats = {
    totalWarehouses: warehousesQuery.data?.filter(w => w.is_active).length || 0,
    totalProducts: productsQuery.data?.filter(p => p.is_active).length || 0,
    lowStockProducts: stockQuery.data?.filter(s => 
      s.product?.reorder_point && (s.available_quantity || 0) <= s.product.reorder_point
    ).length || 0,
    totalMovementsToday: movementsQuery.data?.filter(m => 
      new Date(m.created_at || '').toDateString() === new Date().toDateString()
    ).length || 0,
    totalStockValue: stockQuery.data?.reduce((sum, s) => 
      sum + (s.quantity * (s.product?.unit_cost || 0)), 0
    ) || 0,
  };

  return {
    // Warehouses
    warehouses: warehousesQuery.data || [],
    warehousesLoading: warehousesQuery.isLoading,
    createWarehouse,
    updateWarehouse,

    // Products
    products: productsQuery.data || [],
    productsLoading: productsQuery.isLoading,
    createProduct,
    updateProduct,

    // Stock
    stock: stockQuery.data || [],
    stockLoading: stockQuery.isLoading,

    // Movements
    movements: movementsQuery.data || [],
    movementsLoading: movementsQuery.isLoading,
    createMovement,
    stockIn,
    stockOut,
    transfer,

    // Stats
    inventoryStats,
  };
};
