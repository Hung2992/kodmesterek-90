import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface OwnerRevenueConfig {
  id: string;
  owner_user_id: string;
  owner_share_percentage: number;
  platform_share_percentage: number;
  paypal_email: string | null;
  payout_currency: string;
  auto_payout_enabled: boolean;
  auto_payout_threshold: number;
}

export interface OwnerRevenueMonthly {
  id: string;
  month: string;
  total_revenue: number;
  subscription_revenue: number;
  transaction_revenue: number;
  other_revenue: number;
  owner_share: number;
  platform_share: number;
  owner_share_percentage: number;
  paid_out: number;
  pending_payout: number;
  status: string;
}

export interface OwnerPayout {
  id: string;
  month_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  paypal_email: string | null;
  paypal_payout_id: string | null;
  paypal_batch_id: string | null;
  status: string;
  requested_at: string;
  processed_at: string | null;
  failed_reason: string | null;
}

export function useOwnerRevenueConfig() {
  return useQuery({
    queryKey: ['owner-revenue-config'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('owner_revenue_config')
        .select('*')
        .limit(1)
        .single() as any;
      if (error) throw error;
      return data as OwnerRevenueConfig;
    },
  });
}

export function useOwnerRevenueMonthly() {
  return useQuery({
    queryKey: ['owner-revenue-monthly'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('owner_revenue_monthly')
        .select('*')
        .order('month', { ascending: false })
        .limit(12) as any;
      if (error) throw error;
      return (data || []) as OwnerRevenueMonthly[];
    },
  });
}

export function useOwnerPayouts() {
  return useQuery({
    queryKey: ['owner-payouts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('owner_payouts')
        .select('*')
        .order('requested_at', { ascending: false })
        .limit(20) as any;
      if (error) throw error;
      return (data || []) as OwnerPayout[];
    },
  });
}

export function useUpdateOwnerConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (updates: Partial<OwnerRevenueConfig> & { id: string }) => {
      const { id, ...rest } = updates;
      const { error } = await supabase
        .from('owner_revenue_config')
        .update(rest as any)
        .eq('id', id) as any;
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owner-revenue-config'] });
      toast.success('Beállítások mentve');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useRequestOwnerPayout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ monthId, amount }: { monthId: string; amount: number }) => {
      const { data, error } = await supabase.functions.invoke('owner-paypal-payout', {
        body: { month_id: monthId, amount },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owner-revenue-monthly'] });
      qc.invalidateQueries({ queryKey: ['owner-payouts'] });
      toast.success('Kifizetés elindítva PayPal-on');
    },
    onError: (e: Error) => toast.error(`Kifizetés sikertelen: ${e.message}`),
  });
}
