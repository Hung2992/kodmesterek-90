import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface UserBankAccount {
  id: string;
  user_id: string;
  bank_name: string;
  account_holder_name: string;
  iban: string;
  swift_bic: string | null;
  currency: string;
  is_primary: boolean;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export function useUserBankAccounts() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['user-bank-accounts', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_bank_accounts')
        .select('*')
        .eq('user_id', user!.id)
        .order('is_primary', { ascending: false });
      if (error) throw error;
      return data as UserBankAccount[];
    },
    enabled: !!user?.id,
  });
}

export function useAddBankAccount() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (account: {
      bank_name: string;
      account_holder_name: string;
      iban: string;
      swift_bic?: string;
      currency?: string;
      is_primary?: boolean;
    }) => {
      if (account.is_primary) {
        await supabase
          .from('user_bank_accounts')
          .update({ is_primary: false })
          .eq('user_id', user!.id);
      }
      const { data, error } = await supabase
        .from('user_bank_accounts')
        .insert({ ...account, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bank-accounts'] });
      toast({ title: 'Bankszámla hozzáadva', description: 'Az új bankszámla sikeresen mentésre került.' });
    },
    onError: () => {
      toast({ title: 'Hiba', description: 'A bankszámla hozzáadása sikertelen.', variant: 'destructive' });
    },
  });
}

export function useDeleteBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (accountId: string) => {
      const { error } = await supabase
        .from('user_bank_accounts')
        .delete()
        .eq('id', accountId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bank-accounts'] });
      toast({ title: 'Bankszámla törölve' });
    },
    onError: () => {
      toast({ title: 'Hiba', description: 'A bankszámla törlése sikertelen.', variant: 'destructive' });
    },
  });
}
