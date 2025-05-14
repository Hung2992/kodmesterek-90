
import React from 'react';
import { Button } from "@/components/ui/button";
import { Download } from 'lucide-react';
import { NewTransactionDialog } from '../NewTransactionDialog';
import { Transaction } from '@/types/transaction';

interface ExportButtonGroupProps {
  onExportCSV: () => void;
  onTransactionCreate: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
}

export function ExportButtonGroup({ onExportCSV, onTransactionCreate }: ExportButtonGroupProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-end">
      <Button 
        className="flex items-center gap-2" 
        variant="outline"
        onClick={onExportCSV}
      >
        <Download className="h-4 w-4" />
        CSV Exportálás
      </Button>
      <NewTransactionDialog onTransactionCreate={onTransactionCreate} />
    </div>
  );
}
