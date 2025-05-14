
import React from 'react';
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Transaction } from '@/types/transaction';
import { TransactionTableRow } from './TransactionTableRow';

interface TransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
  onDeleteTransaction: (id: string) => Promise<void>;
}

export function TransactionList({ transactions, isLoading, onDeleteTransaction }: TransactionListProps) {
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
            />
          ))
        )}
      </TableBody>
    </Table>
  );
}
