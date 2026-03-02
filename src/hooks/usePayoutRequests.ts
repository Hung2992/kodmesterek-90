import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface PayoutRequest {
  id: string;
  user_id: string;
  bank_account_id: string;
  amount: number;
  currency: string;
  status: string;
  approval_type: string;
  auto_approved: boolean;
  approved_by: string | null;
  approved_at: string | null;
  rejected_by: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  paid_at: string | null;
  payment_reference: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PayoutSettings {
  id: string;
  auto_approve_enabled: boolean;
  auto_approve_threshold: number;
  min_payout_amount: number;
  max_payout_amount: number;
  payout_currency: string;
}

export function usePayoutRequests() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['payout-requests', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payout_requests')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PayoutRequest[];
    },
    enabled: !!user?.id,
  });
}

export function usePayoutSettings() {
  return useQuery({
    queryKey: ['payout-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payout_settings')
        .select('*')
        .limit(1)
        .single();
      if (error) throw error;
      return data as PayoutSettings;
    },
  });
}

export function useCreatePayoutRequest() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (payload: {
      bank_account_id: string;
      amount: number;
      currency?: string;
      notes?: string;
    }) => {
      // Fetch payout settings to determine approval type
      const { data: settings } = await supabase
        .from('payout_settings')
        .select('*')
        .limit(1)
        .single();

      const autoApprove = settings?.auto_approve_enabled && payload.amount <= (settings?.auto_approve_threshold ?? 0);
      const approvalType = autoApprove ? 'auto' : (settings?.auto_approve_enabled ? 'threshold' : 'manual');

      const { data, error } = await supabase
        .from('payout_requests')
        .insert({
          user_id: user!.id,
          bank_account_id: payload.bank_account_id,
          amount: payload.amount,
          currency: payload.currency ?? 'HUF',
          notes: payload.notes,
          approval_type: approvalType,
          auto_approved: autoApprove ?? false,
          status: autoApprove ? 'approved' : 'pending',
          approved_at: autoApprove ? new Date().toISOString() : null,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payout-requests'] });
      queryClient.invalidateQueries({ queryKey: ['user-balance'] });
      toast({
        title: data.auto_approved ? 'Kifizetés jóváhagyva' : 'Kifizetés igényelve',
        description: data.auto_approved
          ? `${Number(data.amount).toLocaleString()} ${data.currency} automatikusan jóváhagyva.`
          : `${Number(data.amount).toLocaleString()} ${data.currency} – admin jóváhagyásra vár.`,
      });
    },
    onError: () => {
      toast({ title: 'Hiba', description: 'A kifizetés igénylése sikertelen.', variant: 'destructive' });
    },
  });
}
