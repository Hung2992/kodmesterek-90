
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { 
  PlusCircle, 
  FileDown, 
  FileText, 
  FileSpreadsheet,
  FileJson
} from "lucide-react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NewTransactionDialog } from "../NewTransactionDialog";
import { Transaction } from '@/types/transaction';

interface ExportButtonGroupProps {
  onExportCSV: () => void;
  onExportJSON?: () => void;
  onExportXLSX?: () => void;
  onTransactionCreate?: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
}

export function ExportButtonGroup({
  onExportCSV,
  onExportJSON,
  onExportXLSX,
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

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              <FileDown className="h-4 w-4" />
              Exportálás
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Exportálási lehetőségek</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onExportCSV} className="flex items-center gap-2 cursor-pointer">
              <FileText className="h-4 w-4" />
              CSV formátumban
            </DropdownMenuItem>
            {onExportXLSX && (
              <DropdownMenuItem 
                onClick={onExportXLSX} 
                className="flex items-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Excel (XLSX) formátum
              </DropdownMenuItem>
            )}
            {onExportJSON && (
              <DropdownMenuItem 
                onClick={onExportJSON} 
                className="flex items-center gap-2 cursor-pointer"
              >
                <FileJson className="h-4 w-4" />
                JSON formátum
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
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
