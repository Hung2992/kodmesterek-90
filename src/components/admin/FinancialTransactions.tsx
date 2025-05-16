
import React, { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionSummaryCard } from './finance/components/TransactionSummaryCard';
import { ExportButtonGroup } from './finance/components/ExportButtonGroup';
import { TransactionFilter } from './finance/TransactionFilter';
import { TransactionList } from './finance/components/TransactionList';
import { toast } from "@/hooks/use-toast";
import { exportTransactionsToExcel, exportTransactionsToJSON } from '@/utils/exportUtils';
import { useTransactionStore } from '@/store/useTransactionStore';
import { Loader2 } from 'lucide-react';

export function FinancialTransactions() {
  const { 
    transactions,
    filteredTransactions,
    summary,
    isLoading,
    status,
    fetchTransactions,
    createTransaction,
    deleteTransaction,
    filterTransactions
  } = useTransactionStore();

  // Tranzakciók lekérése szelektíven
  useEffect(() => {
    if (transactions.length === 0 && status.fetch !== 'loading') {
      fetchTransactions();
    }
  }, [transactions.length, status.fetch, fetchTransactions]);

  // Adatexport kezelése
  const handleExportCSV = () => {
    try {
      exportTransactionsToExcel(filteredTransactions);
      
      toast({
        title: "Sikeres exportálás",
        description: "A tranzakciók exportálva CSV formátumban"
      });
    } catch (error) {
      toast({
        title: "Hiba történt",
        description: "Az adatok exportálása sikertelen volt",
        variant: "destructive"
      });
    }
  };
  
  // JSON export kezelése
  const handleExportJSON = () => {
    try {
      exportTransactionsToJSON(filteredTransactions);
      
      toast({
        title: "Sikeres exportálás",
        description: "A tranzakciók exportálva JSON formátumban"
      });
    } catch (error) {
      toast({
        title: "Hiba történt",
        description: "Az adatok exportálása sikertelen volt",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <TransactionSummaryCard summary={summary} />
        <ExportButtonGroup 
          onExportCSV={handleExportCSV}
          onExportJSON={handleExportJSON}
          onTransactionCreate={createTransaction}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Pénzügyi tranzakciók
            {status.fetch === 'loading' && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </CardTitle>
          <CardDescription>Bevételek és kiadások nyomon követése</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <TransactionFilter onFilterChange={filterTransactions} />
          <TransactionList 
            transactions={filteredTransactions} 
            isLoading={isLoading || status.fetch === 'loading'} 
            onDeleteTransaction={deleteTransaction}
            deleteStatus={status.delete} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
