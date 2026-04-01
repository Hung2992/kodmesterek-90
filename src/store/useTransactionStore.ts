import { create } from 'zustand';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

type LoadingStatus = 'idle' | 'loading' | 'success' | 'error';

interface DBTransaction {
  id: string;
  user_id: string;
  type: string;
  amount: number;
  currency: string;
  method: string;
  description: string;
  status: string;
  reference_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

interface TransactionState {
  transactions: DBTransaction[];
  filteredTransactions: DBTransaction[];
  isLoading: boolean;
  status: {
    fetch: LoadingStatus;
    create: LoadingStatus;
    delete: LoadingStatus;
  };
  error: string | null;
  summary: {
    income: number;
    expense: number;
    balance: number;
    pending: number;
  };
  fetchTransactions: () => Promise<void>;
  createTransaction: (transaction: {
    type: string;
    amount: number;
    currency?: string;
    method?: string;
    description: string;
    status?: string;
  }) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  filterTransactions: (filters: {
    search?: string;
    type?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
  }) => void;
}

function calcSummary(transactions: DBTransaction[]) {
  const completed = transactions.filter(t => t.status === 'completed');
  const income = completed.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const expense = completed.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const pending = transactions.filter(t => t.status === 'pending').reduce((s, t) => s + Number(t.amount), 0);
  return { income, expense, balance: income - expense, pending };
}

export const useTransactionStore = create<TransactionState>()(
  (set, get) => ({
    transactions: [],
    filteredTransactions: [],
    isLoading: false,
    status: { fetch: 'idle', create: 'idle', delete: 'idle' },
    error: null,
    summary: { income: 0, expense: 0, balance: 0, pending: 0 },

    fetchTransactions: async () => {
      set({ status: { ...get().status, fetch: 'loading' }, isLoading: true, error: null });
      try {
        const { data, error } = await supabase
          .from('financial_transactions')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        const txs = (data ?? []) as DBTransaction[];
        set({
          transactions: txs,
          filteredTransactions: txs,
          summary: calcSummary(txs),
          isLoading: false,
          status: { ...get().status, fetch: 'success' },
        });
      } catch (error) {
        toast({ title: 'Hiba', description: 'Tranzakciók betöltése sikertelen', variant: 'destructive' });
        set({ isLoading: false, status: { ...get().status, fetch: 'error' }, error: (error as Error).message });
      }
    },

    createTransaction: async (transaction) => {
      set({ status: { ...get().status, create: 'loading' }, error: null });
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Nem vagy bejelentkezve');
        const { data, error } = await supabase
          .from('financial_transactions')
          .insert({ ...transaction, user_id: user.id })
          .select()
          .single();
        if (error) throw error;
        const newTx = data as DBTransaction;
        set(state => {
          const txs = [newTx, ...state.transactions];
          return {
            transactions: txs,
            filteredTransactions: txs,
            summary: calcSummary(txs),
            status: { ...state.status, create: 'success' },
          };
        });
        toast({ title: 'Sikeres', description: 'Tranzakció létrehozva' });
      } catch (error) {
        toast({ title: 'Hiba', description: 'Tranzakció létrehozása sikertelen', variant: 'destructive' });
        set({ status: { ...get().status, create: 'error' }, error: (error as Error).message });
        throw error;
      }
    },

    deleteTransaction: async (id: string) => {
      set({ status: { ...get().status, delete: 'loading' }, error: null });
      try {
        const { error } = await supabase.from('financial_transactions').delete().eq('id', id);
        if (error) throw error;
        set(state => {
          const txs = state.transactions.filter(t => t.id !== id);
          return {
            transactions: txs,
            filteredTransactions: txs,
            summary: calcSummary(txs),
            status: { ...state.status, delete: 'success' },
          };
        });
        toast({ title: 'Törölve', description: 'Tranzakció sikeresen törölve' });
      } catch (error) {
        toast({ title: 'Hiba', description: 'Törlés sikertelen', variant: 'destructive' });
        set({ status: { ...get().status, delete: 'error' }, error: (error as Error).message });
        throw error;
      }
    },

    filterTransactions: (filters) => {
      const { transactions } = get();
      let result = [...transactions];
      if (filters.search) {
        const s = filters.search.toLowerCase();
        result = result.filter(t => t.id.toLowerCase().includes(s) || t.description.toLowerCase().includes(s));
      }
      if (filters.type && filters.type !== 'all') result = result.filter(t => t.type === filters.type);
      if (filters.status && filters.status !== 'all') result = result.filter(t => t.status === filters.status);
      if (filters.dateFrom) {
        const d = new Date(filters.dateFrom);
        result = result.filter(t => new Date(t.created_at) >= d);
      }
      if (filters.dateTo) {
        const d = new Date(filters.dateTo);
        d.setHours(23, 59, 59, 999);
        result = result.filter(t => new Date(t.created_at) <= d);
      }
      set({ filteredTransactions: result });
    },
  })
);
