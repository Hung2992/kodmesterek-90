
import React from 'react';
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Transaction } from '@/types/transaction';
import { TransactionTableRow } from './TransactionTableRow';
import { VirtualizedTransactionList } from './VirtualizedTransactionList';

interface TransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
  onDeleteTransaction: (id: string) => Promise<void>;
  deleteStatus?: 'idle' | 'loading' | 'success' | 'error';
}

const VIRTUALIZATION_THRESHOLD = 50; // Ha több mint 50 elem van, virtualizálunk

export function TransactionList({ 
  transactions, 
  isLoading, 
  onDeleteTransaction,
  deleteStatus = 'idle' 
}: TransactionListProps) {
  // Ha sok tranzakció van, használjuk a virtualizált listát
  if (transactions.length > VIRTUALIZATION_THRESHOLD) {
    return (
      <VirtualizedTransactionList 
        transactions={transactions}
        isLoading={isLoading}
        onDeleteTransaction={onDeleteTransaction}
        deleteStatus={deleteStatus}
      />
    );
  }

  // Hagyományos lista kisebb adatmennyiséghez
  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    );
  }

  return (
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
        {transactions.length === 0 ? (
          <TableRow>
            <td colSpan={7} className="h-24 text-center">
              Nincsenek tranzakciók
            </td>
          </TableRow>
        ) : (
          transactions.map((transaction) => (
            <TransactionTableRow 
              key={transaction.id} 
              transaction={transaction} 
              onDelete={onDeleteTransaction} 
              deleteStatus={deleteStatus}
            />
          ))
        )}
      </TableBody>
    </Table>
  );
}
