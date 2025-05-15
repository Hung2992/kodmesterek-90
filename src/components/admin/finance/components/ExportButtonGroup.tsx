
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle, FileDown, FilePlus } from "lucide-react";
import { NewTransactionDialog } from "../NewTransactionDialog";
import { Transaction } from '@/types/transaction';

interface ExportButtonGroupProps {
  onExportCSV: () => void;
  onTransactionCreate?: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
}

export function ExportButtonGroup({
  onExportCSV,
  onTransactionCreate
}: ExportButtonGroupProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="flex items-center gap-2"
          onClick={() => setIsDialogOpen(true)}
        >
          <PlusCircle className="h-4 w-4" />
          Új tranzakció
        </Button>

        <Button
          variant="outline"
          className="flex items-center gap-2"
          onClick={onExportCSV}
        >
          <FileDown className="h-4 w-4" />
          Exportálás CSV
        </Button>
      </div>

      {onTransactionCreate && (
        <NewTransactionDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onTransactionCreate={onTransactionCreate}
        />
      )}
    </>
  );
}
