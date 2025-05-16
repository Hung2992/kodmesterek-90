
import React from 'react';
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Transaction } from '@/types/transaction';
import { formatCurrency } from '@/utils/exportUtils';
import { Trash2, Loader2 } from "lucide-react";

interface TransactionTableRowProps {
  transaction: Transaction;
  onDelete: (id: string) => Promise<void>;
  deleteStatus?: 'idle' | 'loading' | 'success' | 'error';
}

export function TransactionTableRow({ transaction, onDelete, deleteStatus = 'idle' }: TransactionTableRowProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);
  
  // Helyi deleteStatus kezelés
  React.useEffect(() => {
    if (deleteStatus === 'success' || deleteStatus === 'error') {
      setIsDeleting(false);
    }
  }, [deleteStatus]);

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('hu-HU', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  const getTypeText = (type: string) => {
    const typeMap: Record<string, string> = {
      income: 'Bevétel',
      expense: 'Kiadás',
      withdrawal: 'Kivét',
      deposit: 'Befizetés',
      pending: 'Függő'
    };
    return typeMap[type] || type;
  };

  const getTypeVariant = (type: string) => {
    const variantMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      income: 'default',
      expense: 'destructive',
      withdrawal: 'destructive',
      deposit: 'default',
      pending: 'outline'
    };
    return variantMap[type] || 'secondary';
  };

  const getStatusVariant = (status: string) => {
    const variantMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      completed: 'default',
      pending: 'secondary',
      failed: 'destructive'
    };
    return variantMap[status] || 'secondary';
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      completed: 'Teljesítve',
      pending: 'Folyamatban',
      failed: 'Sikertelen'
    };
    return statusMap[status] || status;
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(transaction.id);
    } catch (error) {
      setIsDeleting(false);
    }
  };

  return (
    <TableRow>
      <TableCell className="font-mono text-xs">{transaction.id}</TableCell>
      <TableCell>{formatDate(transaction.timestamp)}</TableCell>
      <TableCell className="max-w-[200px] truncate">{transaction.description}</TableCell>
      <TableCell className="text-right font-mono">
        {formatCurrency(transaction.amount, transaction.currency)}
      </TableCell>
      <TableCell>
        <Badge variant={getTypeVariant(transaction.type)}>
          {getTypeText(transaction.type)}
        </Badge>
      </TableCell>
      <TableCell>
        <Badge variant={getStatusVariant(transaction.status)}>
          {getStatusText(transaction.status)}
        </Badge>
      </TableCell>
      <TableCell className="text-right">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          {isDeleting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      </TableCell>
    </TableRow>
  );
}
