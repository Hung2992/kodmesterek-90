/**
 * useLogistics - Hook for Logistics module operations
 * 
 * Manages shipments and delivery tracking
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

// Types from Supabase
type Shipment = Database['public']['Tables']['shipments']['Row'];
type ShipmentInsert = Database['public']['Tables']['shipments']['Insert'];

// Re-export types
export type { Shipment };

// Status type
type ShipmentStatus = 'pending' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed' | 'returned';

// Carriers
export const CARRIERS = [
  { id: 'gls', name: 'GLS', trackingUrlTemplate: 'https://gls-group.eu/HU/hu/csomagkovetes?match={tracking}' },
  { id: 'dpd', name: 'DPD', trackingUrlTemplate: 'https://tracking.dpd.de/status/hu_HU/parcel/{tracking}' },
  { id: 'foxpost', name: 'Foxpost', trackingUrlTemplate: 'https://foxpost.hu/csomagkovetes?code={tracking}' },
  { id: 'mpl', name: 'Magyar Posta', trackingUrlTemplate: 'https://www.posta.hu/nyomkovetes/nyitooldal?searchvalue={tracking}' },
  { id: 'express_one', name: 'Express One', trackingUrlTemplate: 'https://expressone.hu/nyomkovetes/{tracking}' },
  { id: 'other', name: 'Egyéb', trackingUrlTemplate: null },
];

// Shipment statuses
export const SHIPMENT_STATUSES = [
  { id: 'pending', label: 'Függőben', color: 'bg-slate-500', icon: 'Package' },
  { id: 'picked_up', label: 'Felvéve', color: 'bg-blue-500', icon: 'Truck' },
  { id: 'in_transit', label: 'Szállítás alatt', color: 'bg-amber-500', icon: 'Navigation' },
  { id: 'out_for_delivery', label: 'Kiszállítás alatt', color: 'bg-indigo-500', icon: 'MapPin' },
  { id: 'delivered', label: 'Kézbesítve', color: 'bg-green-500', icon: 'CheckCircle' },
  { id: 'failed', label: 'Sikertelen', color: 'bg-red-500', icon: 'XCircle' },
  { id: 'returned', label: 'Visszaküldve', color: 'bg-orange-500', icon: 'RotateCcw' },
];

// Hook
export const useLogistics = (organizationId?: string) => {
  const queryClient = useQueryClient();

  // Shipments
  const shipmentsQuery = useQuery({
    queryKey: ['shipments', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('shipments')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const createShipment = useMutation({
    mutationFn: async (shipment: ShipmentInsert) => {
      // Generate shipment number
      const shipmentNumber = `SHP-${Date.now().toString(36).toUpperCase()}`;
      
      const { data, error } = await supabase
        .from('shipments')
        .insert({
          ...shipment,
          shipment_number: shipmentNumber,
          status: 'pending',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      toast.success('Szállítmány létrehozva!');
    },
  });

  const updateShipment = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Shipment> & { id: string }) => {
      const { data, error } = await supabase
        .from('shipments')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      toast.success('Szállítmány frissítve!');
    },
  });

  const updateShipmentStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ShipmentStatus }) => {
      const updates: Partial<Shipment> = { status };
      
      if (status === 'picked_up') {
        updates.shipped_at = new Date().toISOString();
      } else if (status === 'delivered') {
        updates.actual_delivery = new Date().toISOString();
      }
      
      const { data, error } = await supabase
        .from('shipments')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      const statusLabel = SHIPMENT_STATUSES.find(s => s.id === data.status)?.label || data.status;
      toast.success(`Státusz frissítve: ${statusLabel}`);
    },
  });

  const addTrackingNumber = useMutation({
    mutationFn: async ({ id, carrier, trackingNumber }: { id: string; carrier: string; trackingNumber: string }) => {
      const carrierInfo = CARRIERS.find(c => c.id === carrier);
      const trackingUrl = carrierInfo?.trackingUrlTemplate?.replace('{tracking}', trackingNumber) || null;
      
      const { data, error } = await supabase
        .from('shipments')
        .update({
          carrier,
          tracking_number: trackingNumber,
          tracking_url: trackingUrl,
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      toast.success('Követési szám hozzáadva!');
    },
  });

  const deleteShipment = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('shipments')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      toast.success('Szállítmány törölve!');
    },
  });

  // Filter helpers
  const getShipmentsByStatus = (status: ShipmentStatus) => {
    return shipmentsQuery.data?.filter(s => s.status === status) || [];
  };

  const getActiveShipments = () => {
    return shipmentsQuery.data?.filter(s => 
      !['delivered', 'failed', 'returned'].includes(s.status || '')
    ) || [];
  };

  const getRecentDeliveries = (days: number = 7) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    return shipmentsQuery.data?.filter(s => 
      s.status === 'delivered' && 
      s.actual_delivery && 
      new Date(s.actual_delivery) >= cutoff
    ) || [];
  };

  // Stats
  const logisticsStats = {
    totalShipments: shipmentsQuery.data?.length || 0,
    pendingShipments: getShipmentsByStatus('pending').length,
    inTransitShipments: shipmentsQuery.data?.filter(s => 
      ['picked_up', 'in_transit', 'out_for_delivery'].includes(s.status || '')
    ).length || 0,
    deliveredToday: shipmentsQuery.data?.filter(s => 
      s.status === 'delivered' && 
      s.actual_delivery && 
      new Date(s.actual_delivery).toDateString() === new Date().toDateString()
    ).length || 0,
    failedShipments: getShipmentsByStatus('failed').length,
    totalShippingCost: shipmentsQuery.data?.reduce((sum, s) => sum + (s.shipping_cost || 0), 0) || 0,
    avgDeliveryTime: 0, // Would need more complex calculation
    onTimeDeliveryRate: 0, // Would need estimated vs actual comparison
  };

  // Status breakdown for chart
  const statusBreakdown = SHIPMENT_STATUSES.map(status => ({
    ...status,
    count: getShipmentsByStatus(status.id as ShipmentStatus).length,
  }));

  return {
    // Shipments
    shipments: shipmentsQuery.data || [],
    shipmentsLoading: shipmentsQuery.isLoading,
    createShipment,
    updateShipment,
    updateShipmentStatus,
    addTrackingNumber,
    deleteShipment,

    // Filters
    getShipmentsByStatus,
    getActiveShipments,
    getRecentDeliveries,

    // Stats
    logisticsStats,
    statusBreakdown,

    // Constants
    carriers: CARRIERS,
    statuses: SHIPMENT_STATUSES,
  };
};
