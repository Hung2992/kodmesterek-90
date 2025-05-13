
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, FileText, DollarSign, Trash2 } from 'lucide-react';
import { NewTransactionDialog } from './finance/NewTransactionDialog';
import { TransactionFilter } from './finance/TransactionFilter';
import { Transaction } from '@/types/transaction';
import TransactionService from '@/services/transactionService';
import { toast } from "@/hooks/use-toast";
import { transactionsToCSV, downloadCSV, getTransactionTypeLabel, getTransactionStatusLabel } from '@/utils/exportUtils';

export function FinancialTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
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
      setSummary(TransactionService.getSummary());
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
    // Itt implementálnánk a szűrési logikát
    // Ez példa adat, valós használatban API hívás vagy helyi szűrés lenne
  };

  // Adatexport kezelése
  const handleExportCSV = () => {
    try {
      const csvContent = transactionsToCSV(transactions);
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

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'income': 
      case 'deposit': 
        return 'bg-green-100 text-green-800';
      case 'expense': 
      case 'withdrawal': 
        return 'bg-red-100 text-red-800';
      default: 
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAmountColor = (transaction: Transaction) => {
    if (transaction.type === 'income' || transaction.type === 'deposit') {
      return 'text-green-600';
    }
    return 'text-red-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <Card className="w-full md:w-1/2">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Pénzügyi összesítő</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Bevételek (havi)</p>
                <p className="text-2xl font-bold text-green-600">{summary.income.toLocaleString()} Ft</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Kiadások (havi)</p>
                <p className="text-2xl font-bold text-red-500">{summary.expense.toLocaleString()} Ft</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Egyenleg</p>
                <p className="text-2xl font-bold">{summary.balance.toLocaleString()} Ft</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Várakozó kifizetések</p>
                <p className="text-2xl font-bold text-amber-500">{summary.pending.toLocaleString()} Ft</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="flex flex-wrap gap-2 justify-end">
          <Button 
            className="flex items-center gap-2" 
            variant="outline"
            onClick={handleExportCSV}
          >
            <Download className="h-4 w-4" />
            CSV Exportálás
          </Button>
          <NewTransactionDialog onTransactionCreate={handleCreateTransaction} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pénzügyi tranzakciók</CardTitle>
          <CardDescription>Bevételek és kiadások nyomon követése</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <TransactionFilter onFilterChange={handleFilterChange} />
          
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Azonosító</TableHead>
                <TableHead>Dátum</TableHead>
                <TableHead>Leírás</TableHead>
                <TableHead className="text-right">Összeg</TableHead>
                <TableHead>Típus</TableHead>
                <TableHead>Állapot</TableHead>
                <TableHead className="text-right">Műveletek</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 && !isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    Nincsenek tranzakciók
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="font-medium">{transaction.id}</TableCell>
                    <TableCell>{typeof transaction.timestamp === 'string' ? 
                      transaction.timestamp : 
                      transaction.timestamp.toISOString().split('T')[0]}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell className={`text-right font-medium ${getAmountColor(transaction)}`}>
                      {transaction.amount.toLocaleString()} {transaction.currency}
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${getTypeColor(transaction.type)}`}>
                        {getTransactionTypeLabel(transaction.type)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(transaction.status)}`}>
                        {getTransactionStatusLabel(transaction.status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="sm">
                        <FileText className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <DollarSign className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteTransaction(transaction.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
