/**
 * ContractList - Szerződések listázása és kezelése
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  XCircle,
  Pencil,
  Download,
  Send,
  MoreHorizontal
} from 'lucide-react';
import { WorkContract, ContractStatus } from '@/types/workforce';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ContractListProps {
  contracts: WorkContract[];
  onEdit?: (contract: WorkContract) => void;
  onSend?: (contract: WorkContract) => void;
  onDownload?: (contract: WorkContract) => void;
  onTerminate?: (contract: WorkContract) => void;
}

const STATUS_CONFIG: Record<ContractStatus, { label: string; icon: React.ElementType; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  draft: { label: 'Vázlat', icon: Pencil, variant: 'outline' },
  pending: { label: 'Aláírásra vár', icon: Clock, variant: 'secondary' },
  active: { label: 'Aktív', icon: CheckCircle2, variant: 'default' },
  completed: { label: 'Lezárt', icon: CheckCircle2, variant: 'outline' },
  terminated: { label: 'Megszüntetve', icon: XCircle, variant: 'destructive' },
};

export const ContractList: React.FC<ContractListProps> = ({
  contracts,
  onEdit,
  onSend,
  onDownload,
  onTerminate,
}) => {
  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), 'yyyy. MMM d.', { locale: hu });
  };

  const formatRate = (contract: WorkContract) => {
    const types = {
      hourly: '/óra',
      fixed: ' (fix)',
      monthly: '/hó',
    };
    return `${contract.rate.toLocaleString()} ${contract.currency}${types[contract.rateType]}`;
  };

  if (contracts.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Nincsenek szerződések</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {contracts.map(contract => {
        const statusConfig = STATUS_CONFIG[contract.status];
        const StatusIcon = statusConfig.icon;

        return (
          <Card key={contract.id} className="hover:shadow-md transition-shadow">
            <CardContent className="py-4">
              <div className="flex items-start justify-between gap-4">
                {/* Contract info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold truncate">{contract.title}</h3>
                    <Badge variant={statusConfig.variant} className="gap-1 shrink-0">
                      <StatusIcon className="h-3 w-3" />
                      {statusConfig.label}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                    {contract.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {formatRate(contract)}
                    </span>
                    <span>
                      {formatDate(contract.startDate)}
                      {contract.endDate && ` – ${formatDate(contract.endDate)}`}
                    </span>
                    <span className="text-xs">
                      Fizetési feltétel: {contract.paymentTerms}
                    </span>
                  </div>

                  {/* Signature status */}
                  <div className="flex items-center gap-4 mt-3">
                    <span className={`flex items-center gap-1 text-sm ${contract.signedByCompany ? 'text-green-600' : 'text-muted-foreground'}`}>
                      {contract.signedByCompany ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                      Cég aláírása
                    </span>
                    <span className={`flex items-center gap-1 text-sm ${contract.signedByWorker ? 'text-green-600' : 'text-muted-foreground'}`}>
                      {contract.signedByWorker ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                      Munkaerő aláírása
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {contract.status === 'draft' && (
                      <>
                        <DropdownMenuItem onClick={() => onEdit?.(contract)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Szerkesztés
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onSend?.(contract)}>
                          <Send className="h-4 w-4 mr-2" />
                          Küldés aláírásra
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    <DropdownMenuItem onClick={() => onDownload?.(contract)}>
                      <Download className="h-4 w-4 mr-2" />
                      Letöltés PDF
                    </DropdownMenuItem>
                    {contract.status === 'active' && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => onTerminate?.(contract)}
                          className="text-destructive"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Megszüntetés
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
