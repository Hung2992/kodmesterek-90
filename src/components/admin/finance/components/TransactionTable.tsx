
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FileText, DollarSign, Trash2 } from 'lucide-react';
import { Transaction } from '@/types/transaction';
import { getTransactionTypeLabel, getTransactionStatusLabel } from '@/utils/exportUtils';

interface TransactionTableProps {
  transactions: Transaction[];
  isLoading: boolean;
  onDeleteTransaction: (id: string) => Promise<void>;
}

export function TransactionTable({ transactions, isLoading, onDeleteTransaction }: TransactionTableProps) {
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
                transaction.timestamp.split('T')[0] : 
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
                  onClick={() => onDeleteTransaction(transaction.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
