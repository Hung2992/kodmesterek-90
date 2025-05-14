
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Download, Plus } from 'lucide-react';
import { TransactionForm } from './TransactionForm';
import { Transaction } from '@/types/transaction';

interface ExportButtonGroupProps {
  onExportCSV: () => void;
  onTransactionCreate: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
}

export function ExportButtonGroup({ onExportCSV, onTransactionCreate }: ExportButtonGroupProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleOpenDialog = () => {
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
  };

  return (
    <div className="flex space-x-2">
      <Button 
        variant="outline" 
        size="sm" 
        className="h-9"
        onClick={onExportCSV}
      >
        <Download className="mr-2 h-4 w-4" />
        Exportálás
      </Button>
      <Button 
        size="sm" 
        className="h-9"
        onClick={handleOpenDialog}
      >
        <Plus className="mr-2 h-4 w-4" />
        Új tranzakció
      </Button>

      <TransactionForm 
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        onSubmit={onTransactionCreate}
      />
    </div>
  );
}
