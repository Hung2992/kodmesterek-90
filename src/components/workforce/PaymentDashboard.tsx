/**
 * PaymentDashboard - Fizetések és számlázás dashboard
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  CreditCard, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  DollarSign,
  FileText,
  Download,
  MoreHorizontal,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { Payment, PaymentSummary, PaymentStatus } from '@/types/workforce';
import { format, differenceInDays, isPast } from 'date-fns';
import { hu } from 'date-fns/locale';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface PaymentDashboardProps {
  payments: Payment[];
  summary: PaymentSummary;
  onApprove?: (payment: Payment) => void;
  onMarkPaid?: (payment: Payment) => void;
  onDownloadInvoice?: (payment: Payment) => void;
  onCreateInvoice?: (payment: Payment) => void;
}

const STATUS_CONFIG: Record<PaymentStatus, { label: string; icon: React.ElementType; color: string }> = {
  pending: { label: 'Várakozik', icon: Clock, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30' },
  approved: { label: 'Jóváhagyva', icon: CheckCircle2, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
  paid: { label: 'Kifizetve', icon: CreditCard, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
  overdue: { label: 'Késedelmes', icon: AlertTriangle, color: 'text-red-600 bg-red-100 dark:bg-red-900/30' },
  cancelled: { label: 'Törölve', icon: AlertTriangle, color: 'text-gray-600 bg-gray-100 dark:bg-gray-900/30' },
};

export const PaymentDashboard: React.FC<PaymentDashboardProps> = ({
  payments,
  summary,
  onApprove,
  onMarkPaid,
  onDownloadInvoice,
  onCreateInvoice,
}) => {
  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), 'yyyy. MMM d.', { locale: hu });
  };

  const formatCurrency = (amount: number, currency: string) => {
    return `${amount.toLocaleString()} ${currency}`;
  };

  const getDueDaysText = (dueDate: string, status: PaymentStatus) => {
    if (status === 'paid') return null;
    
    const days = differenceInDays(new Date(dueDate), new Date());
    
    if (days < 0) {
      return <span className="text-red-600">{Math.abs(days)} napja lejárt</span>;
    }
    if (days === 0) {
      return <span className="text-orange-600">Ma lejár</span>;
    }
    if (days <= 7) {
      return <span className="text-yellow-600">{days} nap múlva</span>;
    }
    return <span className="text-muted-foreground">{days} nap múlva</span>;
  };

  const totalAll = summary.totalPending + summary.totalApproved + summary.totalPaid + summary.totalOverdue;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Várakozó</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {formatCurrency(summary.totalPending, summary.currency)}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Jóváhagyott</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(summary.totalApproved, summary.currency)}
                </p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-blue-600/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Kifizetve</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(summary.totalPaid, summary.currency)}
                </p>
              </div>
              <CreditCard className="h-8 w-8 text-green-600/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Késedelmes</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(summary.totalOverdue, summary.currency)}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress bar */}
      {totalAll > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Fizetések eloszlása</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-4 rounded-full overflow-hidden bg-muted">
              {summary.totalPaid > 0 && (
                <div 
                  className="bg-green-500" 
                  style={{ width: `${(summary.totalPaid / totalAll) * 100}%` }} 
                  title={`Kifizetve: ${formatCurrency(summary.totalPaid, summary.currency)}`}
                />
              )}
              {summary.totalApproved > 0 && (
                <div 
                  className="bg-blue-500" 
                  style={{ width: `${(summary.totalApproved / totalAll) * 100}%` }} 
                  title={`Jóváhagyott: ${formatCurrency(summary.totalApproved, summary.currency)}`}
                />
              )}
              {summary.totalPending > 0 && (
                <div 
                  className="bg-yellow-500" 
                  style={{ width: `${(summary.totalPending / totalAll) * 100}%` }} 
                  title={`Várakozó: ${formatCurrency(summary.totalPending, summary.currency)}`}
                />
              )}
              {summary.totalOverdue > 0 && (
                <div 
                  className="bg-red-500" 
                  style={{ width: `${(summary.totalOverdue / totalAll) * 100}%` }} 
                  title={`Késedelmes: ${formatCurrency(summary.totalOverdue, summary.currency)}`}
                />
              )}
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500" /> Kifizetve
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-500" /> Jóváhagyott
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-yellow-500" /> Várakozó
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500" /> Késedelmes
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment list */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Fizetések
          </CardTitle>
          <CardDescription>Összes fizetés és számla áttekintése</CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Nincsenek fizetések</p>
          ) : (
            <div className="space-y-4">
              {payments.map(payment => {
                const statusConfig = STATUS_CONFIG[payment.status];
                const StatusIcon = statusConfig.icon;

                return (
                  <div 
                    key={payment.id} 
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${statusConfig.color}`}>
                        <StatusIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {formatCurrency(payment.grossAmount, payment.currency)}
                          </span>
                          <Badge variant="outline" className={statusConfig.color}>
                            {statusConfig.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{payment.description || 'Fizetés'}</span>
                          {payment.invoiceNumber && (
                            <span className="flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              {payment.invoiceNumber}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(payment.periodStart)} – {formatDate(payment.periodEnd)}
                          </span>
                          {payment.hoursWorked && (
                            <span>{payment.hoursWorked} óra</span>
                          )}
                          {getDueDaysText(payment.dueDate, payment.status)}
                        </div>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {payment.status === 'pending' && (
                          <DropdownMenuItem onClick={() => onApprove?.(payment)}>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Jóváhagyás
                          </DropdownMenuItem>
                        )}
                        {payment.status === 'approved' && (
                          <DropdownMenuItem onClick={() => onMarkPaid?.(payment)}>
                            <CreditCard className="h-4 w-4 mr-2" />
                            Kifizetve
                          </DropdownMenuItem>
                        )}
                        {payment.invoiceUrl ? (
                          <DropdownMenuItem onClick={() => onDownloadInvoice?.(payment)}>
                            <Download className="h-4 w-4 mr-2" />
                            Számla letöltése
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => onCreateInvoice?.(payment)}>
                            <FileText className="h-4 w-4 mr-2" />
                            Számla létrehozása
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
