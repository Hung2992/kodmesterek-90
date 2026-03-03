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

  return useMutation({
    mutationFn: async (payload: {
      bank_account_id: string;
      amount: number;
      notes?: string;
    }) => {
      // Use atomic SECURITY DEFINER RPC — no client-side approval logic
      const { data, error } = await supabase.rpc('create_payout_request', {
        p_bank_account_id: payload.bank_account_id,
        p_amount: payload.amount,
        p_notes: payload.notes ?? null,
      });
      if (error) throw error;
      return data as string; // returns payout UUID
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payout-requests'] });
      queryClient.invalidateQueries({ queryKey: ['user-balance'] });
      toast({
        title: 'Kifizetés igényelve',
        description: 'A kifizetési kérelmed feldolgozás alatt.',
      });
    },
    onError: (error: Error) => {
      const msg = error.message?.includes('Insufficient balance')
        ? 'Nincs elég egyenleg.'
        : error.message?.includes('below minimum')
        ? 'Az összeg a minimum alatt van.'
        : error.message?.includes('above maximum')
        ? 'Az összeg a maximum felett van.'
        : 'A kifizetés igénylése sikertelen.';
      toast({ title: 'Hiba', description: msg, variant: 'destructive' });
    },
  });
}
