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
  daily_withdrawal_limit: number;
  max_daily_requests: number;
  cooldown_minutes: number;
}

export interface PayoutRpcResult {
  id: string;
  status: string;
  auto_approved: boolean;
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
      idempotency_key?: string;
    }) => {
      const { data, error } = await supabase.rpc('create_payout_request', {
        p_bank_account_id: payload.bank_account_id,
        p_amount: payload.amount,
        p_notes: payload.notes ?? null,
        p_idempotency_key: payload.idempotency_key ?? null,
      });
      if (error) throw error;
      // RPC returns TABLE — data is array of rows
      const result = Array.isArray(data) ? data[0] : data;
      return result as PayoutRpcResult;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payout-requests'] });
      queryClient.invalidateQueries({ queryKey: ['user-balance'] });
      toast({
        title: data?.auto_approved ? 'Kifizetés jóváhagyva' : 'Kifizetés igényelve',
        description: data?.auto_approved
          ? 'Automatikusan jóváhagyva, feldolgozás alatt.'
          : 'Admin jóváhagyásra vár.',
      });
    },
    onError: (error: Error) => {
      const m = error.message ?? '';
      const errorMap: Record<string, string> = {
        'INSUFFICIENT_BALANCE': 'Nincs elég egyenleg.',
        'AMOUNT_BELOW_MINIMUM': 'Az összeg a minimum alatt van.',
        'AMOUNT_ABOVE_MAXIMUM': 'Az összeg a maximum felett van.',
        'DAILY_LIMIT_EXCEEDED': 'Napi kifizetési limit elérve.',
        'DAILY_REQUEST_LIMIT_EXCEEDED': 'Napi kérések száma elérve.',
        'COOLDOWN_ACTIVE': 'Túl gyorsan kértél újabb kifizetést.',
        'BANK_ACCOUNT_INVALID': 'A bankszámla nem érvényes vagy nincs hitelesítve.',
        'CURRENCY_MISMATCH': 'Devizanem eltérés.',
        'NO_BALANCE_RECORD': 'Egyenleg rekord nem található.',
      };
      const msg = Object.entries(errorMap).find(([k]) => m.includes(k))?.[1]
        ?? 'A kifizetés igénylése sikertelen.';
      toast({ title: 'Hiba', description: msg, variant: 'destructive' });
    },
  });
}
