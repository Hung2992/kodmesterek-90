import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { CreditCard, RefreshCcw, ArrowDownLeft, FileText, Loader2, CheckCircle, XCircle, Clock, RotateCcw } from 'lucide-react';
import { PaymentForm } from './PaymentForm';
import { usePaymentSystem, PaymentEvent, AuditEntry } from '@/hooks/usePaymentSystem';

const statusConfig: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  success: { icon: <CheckCircle className="h-4 w-4" />, color: 'bg-green-500/10 text-green-700 border-green-200', label: 'Sikeres' },
  failed: { icon: <XCircle className="h-4 w-4" />, color: 'bg-red-500/10 text-red-700 border-red-200', label: 'Sikertelen' },
  pending: { icon: <Clock className="h-4 w-4" />, color: 'bg-yellow-500/10 text-yellow-700 border-yellow-200', label: 'Függőben' },
  refunded: { icon: <RotateCcw className="h-4 w-4" />, color: 'bg-blue-500/10 text-blue-700 border-blue-200', label: 'Visszatérítve' },
  processing: { icon: <Loader2 className="h-4 w-4 animate-spin" />, color: 'bg-purple-500/10 text-purple-700 border-purple-200', label: 'Feldolgozás' },
};

export const PaymentDashboard: React.FC = () => {
  const { listPayments, getAuditTrail, refundPayment, loading } = usePaymentSystem('mock');
  const [payments, setPayments] = useState<PaymentEvent[]>([]);
  const [auditTrail, setAuditTrail] = useState<AuditEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    const [p, a] = await Promise.all([listPayments(), getAuditTrail()]);
    setPayments(p);
    setAuditTrail(a);
    setRefreshing(false);
  };

  useEffect(() => { refresh(); }, []);

  const handleRefund = async (paymentId: string) => {
    const ok = await refundPayment(paymentId, 'User requested refund');
    if (ok) refresh();
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('hu-HU', { style: 'currency', currency, minimumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('hu-HU', { dateStyle: 'short', timeStyle: 'short' });
  };

  const summary = {
    total: payments.length,
    success: payments.filter(p => p.status === 'success').length,
    failed: payments.filter(p => p.status === 'failed').length,
    volume: payments.filter(p => p.status === 'success').reduce((s, p) => s + Number(p.amount), 0),
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{summary.total}</p>
            <p className="text-xs text-muted-foreground">Összes tranzakció</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{summary.success}</p>
            <p className="text-xs text-muted-foreground">Sikeres</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-red-600">{summary.failed}</p>
            <p className="text-xs text-muted-foreground">Sikertelen</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{formatAmount(summary.volume, 'HUF')}</p>
            <p className="text-xs text-muted-foreground">Forgalom</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="form" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="form" className="gap-1">
            <CreditCard className="h-4 w-4" /> Fizetés
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-1">
            <ArrowDownLeft className="h-4 w-4" /> Tranzakciók
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-1">
            <FileText className="h-4 w-4" /> Audit napló
          </TabsTrigger>
        </TabsList>

        <TabsContent value="form">
          <div className="flex justify-center">
            <PaymentForm mode="mock" onSuccess={() => refresh()} />
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Tranzakciók</CardTitle>
                <CardDescription>Fizetési előzmények</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={refresh} disabled={refreshing}>
                <RefreshCcw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </Button>
            </CardHeader>
            <CardContent>
              {payments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Nincs tranzakció</p>
              ) : (
                <div className="space-y-3">
                  {payments.map((p) => {
                    const sc = statusConfig[p.status] || statusConfig.pending;
                    return (
                      <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3 min-w-0">
                          <Badge variant="outline" className={`gap-1 shrink-0 ${sc.color}`}>
                            {sc.icon} {sc.label}
                          </Badge>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{p.description}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(p.created_at)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-sm font-semibold">{formatAmount(p.amount, p.currency)}</span>
                          {p.status === 'success' && (
                            <Button variant="ghost" size="sm" onClick={() => handleRefund(p.id)} disabled={loading}>
                              <RotateCcw className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Audit napló</CardTitle>
              <CardDescription>Megmásíthatatlan fizetési naplóbejegyzések</CardDescription>
            </CardHeader>
            <CardContent>
              {auditTrail.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Nincs audit bejegyzés</p>
              ) : (
                <div className="space-y-2">
                  {auditTrail.map((entry) => (
                    <div key={entry.id} className="p-3 rounded-lg border text-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {entry.previous_status && (
                            <>
                              <Badge variant="outline" className="text-xs">{entry.previous_status}</Badge>
                              <span className="text-muted-foreground">→</span>
                            </>
                          )}
                          <Badge variant="outline" className={`text-xs ${(statusConfig[entry.new_status] || statusConfig.pending).color}`}>
                            {entry.new_status}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">{formatDate(entry.created_at)}</span>
                      </div>
                      {entry.reason && (
                        <p className="text-xs text-muted-foreground mt-1">{entry.reason}</p>
                      )}
                      <p className="text-xs font-mono text-muted-foreground mt-1 truncate">
                        Hash: {entry.audit_hash}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
