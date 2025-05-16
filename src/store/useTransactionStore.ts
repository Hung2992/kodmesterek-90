
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Transaction } from '@/types/transaction';
import TransactionService from '@/services/transactionService';
import { toast } from '@/hooks/use-toast';

interface TransactionState {
  // Állapot
  transactions: Transaction[];
  filteredTransactions: Transaction[];
  isLoading: boolean;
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
      isLoading: true,
      summary: {
        income: 0,
        expense: 0,
        balance: 0,
        pending: 0
      },
      
      // Műveletek implementációi
      fetchTransactions: async () => {
        set({ isLoading: true });
        try {
          const data = await TransactionService.getAll();
          const summary = TransactionService.getSummary();
          set({ 
            transactions: data, 
            filteredTransactions: data,
            summary,
            isLoading: false 
          });
        } catch (error) {
          console.error("Hiba a tranzakciók betöltésekor:", error);
          toast({
            title: "Hiba történt",
            description: "A tranzakciók betöltése sikertelen",
            variant: "destructive"
          });
          set({ isLoading: false });
        }
      },
      
      createTransaction: async (transaction: Omit<Transaction, 'id'>) => {
        try {
          const newTransaction = await TransactionService.create(transaction);
          set(state => ({
            transactions: [newTransaction, ...state.transactions],
            filteredTransactions: [newTransaction, ...state.filteredTransactions],
            summary: TransactionService.getSummary()
          }));
          
          toast({
            title: "Sikeres művelet",
            description: "Az új tranzakció létrehozva"
          });
        } catch (error) {
          console.error("Hiba a tranzakció létrehozásakor:", error);
          toast({
            title: "Hiba történt",
            description: "A tranzakció létrehozása sikertelen",
            variant: "destructive"
          });
        }
      },
      
      deleteTransaction: async (id: string) => {
        try {
          await TransactionService.delete(id);
          set(state => ({
            transactions: state.transactions.filter(t => t.id !== id),
            filteredTransactions: state.filteredTransactions.filter(t => t.id !== id),
            summary: TransactionService.getSummary()
          }));
          
          toast({
            title: "Tranzakció törölve",
            description: "A tranzakciót sikeresen törölte",
          });
        } catch (error) {
          console.error("Hiba a tranzakció törlésekor:", error);
          toast({
            title: "Hiba történt",
            description: "A tranzakció törlése sikertelen",
            variant: "destructive"
          });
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
            
            console.log('A tranzakciós adatok sikeresen betöltve a lokális tárolóból');
          }
        };
      }
    }
  )
);
