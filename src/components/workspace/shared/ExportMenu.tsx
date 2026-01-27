import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Download, FileSpreadsheet, FileJson, FileText, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export type ExportFormat = 'csv' | 'xlsx' | 'json' | 'pdf';

interface ExportMenuProps {
  onExport: (format: ExportFormat) => Promise<void>;
  formats?: ExportFormat[];
  disabled?: boolean;
  className?: string;
}

const formatIcons: Record<ExportFormat, typeof FileSpreadsheet> = {
  csv: FileSpreadsheet,
  xlsx: FileSpreadsheet,
  json: FileJson,
  pdf: FileText,
};

const formatLabels: Record<ExportFormat, string> = {
  csv: 'CSV fájl',
  xlsx: 'Excel (XLSX)',
  json: 'JSON',
  pdf: 'PDF dokumentum',
};

export const ExportMenu: React.FC<ExportMenuProps> = ({
  onExport,
  formats = ['csv', 'xlsx', 'json'],
  disabled = false,
  className,
}) => {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);

  const handleExport = async (format: ExportFormat) => {
    setExporting(format);
    try {
      await onExport(format);
      toast.success(`${formatLabels[format]} exportálva`);
    } catch (error) {
      toast.error('Exportálási hiba', {
        description: error instanceof Error ? error.message : 'Ismeretlen hiba',
      });
    } finally {
      setExporting(null);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled || !!exporting} className={className}>
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Download className="h-4 w-4 mr-2" />
          )}
          Exportálás
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Formátum kiválasztása</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {formats.map((format) => {
          const Icon = formatIcons[format];
          return (
            <DropdownMenuItem
              key={format}
              onClick={() => handleExport(format)}
              disabled={!!exporting}
            >
              <Icon className="h-4 w-4 mr-2" />
              {formatLabels[format]}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
