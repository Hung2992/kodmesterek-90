import React, { useState } from 'react';
import { useRevenueShare, RevenueReport } from '@/hooks/useRevenueShare';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  FileText,
  TrendingUp,
  Calendar,
  CreditCard,
  AlertCircle,
  CheckCircle,
  Clock,
  Loader2,
  PenLine,
  Receipt,
  Percent,
  Gift,
} from 'lucide-react';
import { format, parseISO, startOfMonth, isBefore, differenceInDays } from 'date-fns';
import { hu } from 'date-fns/locale';

interface RevenueShareDashboardProps {
  className?: string;
}

export const RevenueShareDashboard: React.FC<RevenueShareDashboardProps> = ({ className = '' }) => {
  const { contract, reports, payments, loading, declareRevenue } = useRevenueShare();
  const [selectedReport, setSelectedReport] = useState<RevenueReport | null>(null);
  const [showDeclareDialog, setShowDeclareDialog] = useState(false);
  const [declaredAmount, setDeclaredAmount] = useState('');
  const [declarationNotes, setDeclarationNotes] = useState('');
  const [declaring, setDeclaring] = useState(false);

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('hu-HU', {
      style: 'currency',
      currency: 'HUF',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatMonth = (dateStr: string) => {
    const date = parseISO(dateStr);
    return format(date, 'yyyy. MMMM', { locale: hu });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="gap-1"><Clock className="h-3 w-3" /> Függőben</Badge>;
      case 'confirmed':
        return <Badge variant="secondary" className="gap-1"><CheckCircle className="h-3 w-3" /> Megerősítve</Badge>;
      case 'invoiced':
        return <Badge className="gap-1 bg-primary"><Receipt className="h-3 w-3" /> Számlázva</Badge>;
      case 'paid':
        return <Badge className="gap-1 bg-accent text-accent-foreground"><CheckCircle className="h-3 w-3" /> Fizetve</Badge>;
      case 'disputed':
        return <Badge variant="destructive" className="gap-1"><AlertCircle className="h-3 w-3" /> Vitatott</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleDeclareClick = (report: RevenueReport) => {
    setSelectedReport(report);
    setDeclaredAmount(report.declared_revenue?.toString() || '');
    setDeclarationNotes(report.declaration_notes || '');
    setShowDeclareDialog(true);
  };

  const handleDeclareSubmit = async () => {
    if (!selectedReport || !declaredAmount) return;

    const amount = parseFloat(declaredAmount.replace(/\s/g, '').replace(',', '.'));
    if (isNaN(amount) || amount < 0) {
      toast({
        title: "Érvénytelen összeg",
        description: "Kérjük, adj meg egy érvényes összeget.",
        variant: "destructive",
      });
      return;
    }

    setDeclaring(true);
    
    const success = await declareRevenue(selectedReport.id, amount, declarationNotes);
    
    if (success) {
      toast({
        title: "Bevétel bejelentve",
        description: `A ${formatMonth(selectedReport.report_month)} havi bevétel sikeresen bejelentve.`,
      });
      setShowDeclareDialog(false);
    } else {
      toast({
        title: "Hiba történt",
        description: "Nem sikerült bejelenteni a bevételt.",
        variant: "destructive",
      });
    }
    
    setDeclaring(false);
  };

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-48 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!contract) {
    return (
      <Card className={className}>
        <CardContent className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">Nincs aktív szerződésed</h3>
          <p className="text-muted-foreground">
            Válassz egy csomagot a szerződéskötéshez.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Calculate totals
  const currentMonthReport = reports[0];
  const totalPaid = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingPayments = payments
    .filter(p => p.status === 'pending' || p.status === 'processing')
    .reduce((sum, p) => sum + p.amount, 0);

  // Check if in trial period (month-level comparison to match backend logic)
  // Trial applies to the entire month if trial_ends_at falls within that month
  const trialEndsAt = contract.trial_ends_at ? parseISO(contract.trial_ends_at) : null;
  const isInTrial = trialEndsAt
    ? isBefore(startOfMonth(new Date()), startOfMonth(trialEndsAt)) || 
      startOfMonth(new Date()).getTime() === startOfMonth(trialEndsAt).getTime()
    : false;
  const daysUntilTrialEnd = trialEndsAt && isInTrial 
    ? differenceInDays(trialEndsAt, new Date()) 
    : null;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Trial Period Banner */}
      {isInTrial && trialEndsAt && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <Gift className="h-5 w-5 text-primary" />
              <div className="flex-1">
                <p className="font-semibold text-primary">
                  🎉 Próbaidőszak aktív!
                </p>
                <p className="text-sm text-muted-foreground">
                  {contract.trial_months} hónapos próbaidő alatt a 0 bevétel = 0 Ft díj (minimum nem alkalmazott).
                  Lejár: {format(trialEndsAt, 'yyyy. MMMM d.', { locale: hu })}
                </p>
              </div>
              {daysUntilTrialEnd !== null && daysUntilTrialEnd <= 30 && (
                <Badge variant="outline" className="border-primary/50 text-primary">
                  {daysUntilTrialEnd} nap van hátra
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              Szerződés
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{contract.contract_number}</div>
            <p className="text-sm text-muted-foreground">{contract.tier_display_name}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Percent className="h-4 w-4" />
              Díj mértéke
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{contract.revenue_share_percentage}%</div>
            <p className="text-sm text-muted-foreground">
              {isInTrial 
                ? 'Próbaidő alatt: minimum nem alkalmazott' 
                : contract.min_monthly_fee 
                  ? `Minimum: ${formatPrice(contract.min_monthly_fee)}` 
                  : 'Minimum díj nincs beállítva'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              Aktuális hónap
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">
              {currentMonthReport 
                ? formatPrice(currentMonthReport.total_revenue) 
                : formatPrice(0)}
            </div>
            <p className="text-sm text-muted-foreground">
              Díj: {currentMonthReport 
                ? formatPrice(currentMonthReport.calculated_fee) 
                : formatPrice(0)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <CreditCard className="h-4 w-4" />
              Fizetések
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-primary">{formatPrice(totalPaid)}</div>
            <p className="text-sm text-muted-foreground">
              Függőben: {formatPrice(pendingPayments)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Reports */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Havi bevétel jelentések
              </CardTitle>
              <CardDescription>
                Az elmúlt 12 hónap bevételi adatai és díjai
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Még nincsenek havi jelentések
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hónap</TableHead>
                  <TableHead className="text-right">Platform bevétel</TableHead>
                  <TableHead className="text-right">Bevallott bevétel</TableHead>
                  <TableHead className="text-right">Díj</TableHead>
                  <TableHead>Státusz</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">
                      {formatMonth(report.report_month)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatPrice(report.platform_revenue)}
                    </TableCell>
                    <TableCell className="text-right">
                      {report.declared_revenue !== null 
                        ? formatPrice(report.declared_revenue)
                        : <span className="text-muted-foreground">-</span>
                      }
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatPrice(report.calculated_fee)}
                      {report.min_fee_applied && (
                        <Badge variant="outline" className="ml-2 text-xs">min</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(report.status)}
                    </TableCell>
                    <TableCell>
                      {report.status === 'pending' && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeclareClick(report)}
                        >
                          <PenLine className="h-4 w-4 mr-1" />
                          Bevallás
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Declare Revenue Dialog */}
      <Dialog open={showDeclareDialog} onOpenChange={setShowDeclareDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bevétel bevallása</DialogTitle>
            <DialogDescription>
              {selectedReport && formatMonth(selectedReport.report_month)} havi bevétel megadása
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Teljes havi bevétel (HUF)</Label>
              <Input
                id="amount"
                type="text"
                placeholder="Pl. 500000"
                value={declaredAmount}
                onChange={(e) => setDeclaredAmount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                A bevétel 10%-a kerül levonásra díjként.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Megjegyzés (opcionális)</Label>
              <Textarea
                id="notes"
                placeholder="Pl. bevételi források részletezése..."
                value={declarationNotes}
                onChange={(e) => setDeclarationNotes(e.target.value)}
                rows={3}
              />
            </div>

            {declaredAmount && !isNaN(parseFloat(declaredAmount)) && (
              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="flex justify-between items-center">
                    <span>Bevallott bevétel:</span>
                    <span className="font-medium">
                      {formatPrice(parseFloat(declaredAmount.replace(/\s/g, '').replace(',', '.')))}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-primary font-semibold mt-2 pt-2 border-t">
                    <span>Becsült díj (10%):</span>
                    <span>
                      {formatPrice(parseFloat(declaredAmount.replace(/\s/g, '').replace(',', '.')) * 0.1)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeclareDialog(false)}>
              Mégse
            </Button>
            <Button 
              onClick={handleDeclareSubmit}
              disabled={!declaredAmount || declaring}
            >
              {declaring ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Mentés...
                </>
              ) : (
                'Bevétel bevallása'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
