
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Transaction } from '@/types/transaction';
import TransactionService from '@/services/transactionService';
import { toast } from '@/hooks/use-toast';

type LoadingStatus = 'idle' | 'loading' | 'success' | 'error';

interface TransactionState {
  // Állapot
  transactions: Transaction[];
  filteredTransactions: Transaction[];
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
  
  // Műveletek
  fetchTransactions: () => Promise<void>;
  createTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  filterTransactions: (filters: {
    search?: string;
    type?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
  }) => void;
}

// Persist middleware hozzáadása
export const useTransactionStore = create<TransactionState>()(
  persist(
    (set, get) => ({
      // Kezdeti állapot
      transactions: [],
      filteredTransactions: [],
      isLoading: false,
      status: {
        fetch: 'idle',
        create: 'idle',
        delete: 'idle'
      },
      error: null,
      summary: {
        income: 0,
        expense: 0,
        balance: 0,
        pending: 0
      },
      
      // Műveletek implementációi
      fetchTransactions: async () => {
        // Elkerüljük a felesleges adatlekérést
        if (get().transactions.length > 0 && get().status.fetch !== 'loading') {
          return;
        }
        
        set({ status: { ...get().status, fetch: 'loading' }, isLoading: true, error: null });
        
        try {
          const data = await TransactionService.getAll();
          const summary = TransactionService.getSummary();
          
          set({ 
            transactions: data, 
            filteredTransactions: data,
            summary,
            isLoading: false,
            status: { ...get().status, fetch: 'success' }
          });
          
          console.log(`${data.length} tranzakció betöltve`);
        } catch (error) {
          console.error("Hiba a tranzakciók betöltésekor:", error);
          
          toast({
            title: "Hiba történt",
            description: "A tranzakciók betöltése sikertelen",
            variant: "destructive"
          });
          
          set({ 
            isLoading: false, 
            status: { ...get().status, fetch: 'error' },
            error: error instanceof Error ? error.message : 'Ismeretlen hiba'
          });
        }
      },
      
      createTransaction: async (transaction: Omit<Transaction, 'id'>) => {
        set({ status: { ...get().status, create: 'loading' }, error: null });
        
        try {
          const newTransaction = await TransactionService.create(transaction);
          
          set(state => ({
            transactions: [newTransaction, ...state.transactions],
            filteredTransactions: [newTransaction, ...state.filteredTransactions],
            summary: TransactionService.getSummary(),
            status: { ...state.status, create: 'success' }
          }));
          
          toast({
            title: "Sikeres művelet",
            description: "Az új tranzakció létrehozva"
          });
          
          return Promise.resolve();
        } catch (error) {
          console.error("Hiba a tranzakció létrehozásakor:", error);
          
          toast({
            title: "Hiba történt",
            description: "A tranzakció létrehozása sikertelen",
            variant: "destructive"
          });
          
          set({ 
            status: { ...get().status, create: 'error' },
            error: error instanceof Error ? error.message : 'Ismeretlen hiba'
          });
          
          return Promise.reject(error);
        }
      },
      
      deleteTransaction: async (id: string) => {
        set({ status: { ...get().status, delete: 'loading' }, error: null });
        
        try {
          await TransactionService.delete(id);
          
          set(state => ({
            transactions: state.transactions.filter(t => t.id !== id),
            filteredTransactions: state.filteredTransactions.filter(t => t.id !== id),
            summary: TransactionService.getSummary(),
            status: { ...state.status, delete: 'success' }
          }));
          
          toast({
            title: "Tranzakció törölve",
            description: "A tranzakciót sikeresen törölte",
          });
          
          return Promise.resolve();
        } catch (error) {
          console.error("Hiba a tranzakció törlésekor:", error);
          
          toast({
            title: "Hiba történt",
            description: "A tranzakció törlése sikertelen",
            variant: "destructive"
          });
          
          set({ 
            status: { ...get().status, delete: 'error' },
            error: error instanceof Error ? error.message : 'Ismeretlen hiba'
          });
          
          return Promise.reject(error);
        }
      },
      
      filterTransactions: (filters) => {
        const { transactions } = get();
        let result = [...transactions];
        
        // Szöveg alapú keresés
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          result = result.filter(
            t => t.id.toLowerCase().includes(searchLower) || 
                t.description.toLowerCase().includes(searchLower)
          );
        }
        
        // Típus szerinti szűrés
        if (filters.type && filters.type !== 'all') {
          result = result.filter(t => t.type === filters.type);
        }
        
        // Státusz szerinti szűrés
        if (filters.status && filters.status !== 'all') {
          result = result.filter(t => t.status === filters.status);
        }
        
        // Dátum szűrés
        if (filters.dateFrom) {
          const dateFrom = new Date(filters.dateFrom);
          result = result.filter(t => {
            const transactionDate = new Date(t.timestamp);
            return transactionDate >= dateFrom;
          });
        }
        
        if (filters.dateTo) {
          const dateTo = new Date(filters.dateTo);
          dateTo.setHours(23, 59, 59, 999); // Nap végéig
          result = result.filter(t => {
            const transactionDate = new Date(t.timestamp);
            return transactionDate <= dateTo;
          });
        }
        
        set({ filteredTransactions: result });
      }
    }),
    {
      name: 'transaction-storage', // localStorage kulcs neve
      partialize: (state) => ({ 
        transactions: state.transactions,
        // Csak a tranzakciós adatokat mentjük el, a származtatott és állapot-specifikus dolgokat nem
      }),
      onRehydrateStorage: (state) => {
        // Opcionális: Visszaállítás után futtatjuk
        return (rehydratedState, error) => {
          if (error) {
            console.error('Hiba történt az adatok visszaállításakor:', error);
          } else if (rehydratedState) {
            // A szűrt tranzakciók és összesítő adatok újraszámítása
            const { transactions = [] } = rehydratedState;
            rehydratedState.filteredTransactions = [...transactions];
            rehydratedState.summary = TransactionService.getSummary();
            rehydratedState.isLoading = false;
            rehydratedState.status = {
              fetch: 'success',
              create: 'idle',
              delete: 'idle'
            };
            
            console.log('A tranzakciós adatok sikeresen betöltve a lokális tárolóból');
          }
        };
      }
    }
  )
);
