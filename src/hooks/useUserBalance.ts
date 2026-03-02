import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface UserBalance {
  id: string;
  user_id: string;
  available_balance: number;
  pending_balance: number;
  total_withdrawn: number;
  currency: string;
  updated_at: string;
}

export function useUserBalance() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['user-balance', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_balances')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return (data as UserBalance) ?? {
        available_balance: 0,
        pending_balance: 0,
        total_withdrawn: 0,
        currency: 'HUF',
      };
    },
    enabled: !!user?.id,
  });
}
