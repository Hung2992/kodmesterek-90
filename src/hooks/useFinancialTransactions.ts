import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface FinancialTransaction {
  id: string;
  user_id: string;
  type: 'income' | 'expense' | 'withdrawal' | 'deposit' | 'pending';
  amount: number;
  currency: string;
  method: string;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  reference_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export function useFinancialTransactions(limit = 50) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['financial-transactions', user?.id, limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('financial_transactions')
        .select('id, user_id, type, amount, currency, method, description, status, reference_id, metadata, created_at')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data as FinancialTransaction[]) ?? [];
    },
    enabled: !!user?.id,
  });
}

export function useTransactionSummary() {
  const { data: transactions } = useFinancialTransactions(1000);
  const completed = (transactions ?? []).filter(t => t.status === 'completed');
  const income = completed.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const expense = completed.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const pending = (transactions ?? []).filter(t => t.status === 'pending').reduce((s, t) => s + Number(t.amount), 0);
  return { income, expense, balance: income - expense, pending };
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: Omit<FinancialTransaction, 'id' | 'user_id' | 'created_at'>) => {
      const row: any = { ...input, user_id: user!.id };
      const { data, error } = await supabase
        .from('financial_transactions')
        .insert(row)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-transactions'] });
      toast.success('Tranzakció rögzítve');
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
