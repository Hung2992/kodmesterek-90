
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionSummaryCard } from './finance/components/TransactionSummaryCard';
import { ExportButtonGroup } from './finance/components/ExportButtonGroup';
import { TransactionFilter } from './finance/TransactionFilter';
import { TransactionList } from './finance/components/TransactionList';
import { Transaction } from '@/types/transaction';
import TransactionService from '@/services/transactionService';
import { toast } from "@/hooks/use-toast";
import { transactionsToCSV, downloadCSV } from '@/utils/exportUtils';

export function FinancialTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState({
    income: 0,
    expense: 0,
    balance: 0,
    pending: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  // Tranzakciók lekérése
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await TransactionService.getAll();
        setTransactions(data);
        setFilteredTransactions(data);
        setSummary(TransactionService.getSummary());
      } catch (error) {
        toast({
          title: "Hiba történt",
          description: "A tranzakciók betöltése sikertelen",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Új tranzakció létrehozása
  const handleCreateTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    try {
      const newTransaction = await TransactionService.create(transaction);
      setTransactions(prev => [newTransaction, ...prev]);
      setFilteredTransactions(prev => [newTransaction, ...prev]);
      setSummary(TransactionService.getSummary());
      
      toast({
        title: "Sikeres művelet",
        description: "Az új tranzakció létrehozva"
      });
    } catch (error) {
      toast({
        title: "Hiba történt",
        description: "A tranzakció létrehozása sikertelen",
        variant: "destructive"
      });
    }
  };

  // Tranzakció törlése
  const handleDeleteTransaction = async (id: string) => {
    try {
      await TransactionService.delete(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      setFilteredTransactions(prev => prev.filter(t => t.id !== id));
      setSummary(TransactionService.getSummary());
      
      toast({
        title: "Tranzakció törölve",
        description: "A tranzakciót sikeresen törölte",
      });
    } catch (error) {
      toast({
        title: "Hiba történt",
        description: "A tranzakció törlése sikertelen",
        variant: "destructive"
      });
    }
  };

  // Szűrő kezelése
  const handleFilterChange = (filters: any) => {
    console.log("Alkalmazott szűrők:", filters);
    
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
    
    setFilteredTransactions(result);
  };

  // Adatexport kezelése
  const handleExportCSV = () => {
    try {
      const csvContent = transactionsToCSV(filteredTransactions);
      const fileName = `tranzakciok-${new Date().toISOString().slice(0, 10)}.csv`;
      downloadCSV(csvContent, fileName);
      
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <TransactionSummaryCard summary={summary} />
        <ExportButtonGroup 
          onExportCSV={handleExportCSV}
          onTransactionCreate={handleCreateTransaction}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pénzügyi tranzakciók</CardTitle>
          <CardDescription>Bevételek és kiadások nyomon követése</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <TransactionFilter onFilterChange={handleFilterChange} />
          <TransactionList 
            transactions={filteredTransactions} 
            isLoading={isLoading} 
            onDeleteTransaction={handleDeleteTransaction} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
