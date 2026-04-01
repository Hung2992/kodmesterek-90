import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface Investment {
  id: string;
  user_id: string;
  name: string;
  type: string;
  invested_amount: number;
  current_value: number;
  ownership_pct: number | null;
  currency: string;
  status: string;
  notes: string | null;
  invested_at: string;
  created_at: string;
  updated_at: string;
}

export interface PortfolioSummary {
  user_id: string;
  total_investments: number;
  total_invested: number;
  total_current_value: number;
  total_return_pct: number;
  total_profit: number;
}

export function useInvestments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['investments', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('investments')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data as Investment[]) ?? [];
    },
    enabled: !!user?.id,
  });
}

export function usePortfolioSummary() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['portfolio-summary', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('portfolio_summary')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return (data as PortfolioSummary) ?? null;
    },
    enabled: !!user?.id,
  });
}

export function useCreateInvestment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: Omit<Investment, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('investments')
        .insert({ ...input, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio-summary'] });
      toast.success('Befektetés hozzáadva');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteInvestment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('investments').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio-summary'] });
      toast.success('Befektetés törölve');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
