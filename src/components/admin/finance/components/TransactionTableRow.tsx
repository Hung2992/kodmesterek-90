
import React from 'react';
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FileText, DollarSign, Trash2 } from 'lucide-react';
import { Transaction } from '@/types/transaction';
import { getTransactionTypeLabel, getTransactionStatusLabel } from '@/utils/exportUtils';

interface TransactionTableRowProps {
  transaction: Transaction;
  onDelete: (id: string) => Promise<void>;
}

export function TransactionTableRow({ transaction, onDelete }: TransactionTableRowProps) {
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

  const formattedDate = typeof transaction.timestamp === 'string' ? 
    transaction.timestamp.split('T')[0] : 
    transaction.timestamp.toISOString().split('T')[0];

  // Virtualizált nézetben div wrapper, egyébként sima TableRow
  return (
    <TableRow>
      <TableCell className="font-medium">{transaction.id}</TableCell>
      <TableCell>{formattedDate}</TableCell>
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
          onClick={() => onDelete(transaction.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  );
}
