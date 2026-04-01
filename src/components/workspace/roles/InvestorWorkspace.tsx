import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  WorkspaceHeader, 
  StatWidget, 
  QuickActions, 
  NotificationBell,
  DataTable,
  ExportMenu,
  type QuickAction,
  type Notification 
} from '../shared';
import { 
  Landmark, 
  TrendingUp, 
  PieChart, 
  FileText,
  BarChart3,
  Calendar,
  DollarSign,
  LineChart,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { useInvestments, usePortfolioSummary } from '@/hooks/useInvestments';
import { useFinancialTransactions, useTransactionSummary } from '@/hooks/useFinancialTransactions';

export const InvestorWorkspace: React.FC = () => {
  const { data: investments, isLoading: investmentsLoading } = useInvestments();
  const { data: portfolio, isLoading: portfolioLoading } = usePortfolioSummary();
  const { data: transactions, isLoading: txLoading } = useFinancialTransactions(20);
  const txSummary = useTransactionSummary();

  const [notifications, setNotifications] = useState<Notification[]>([]);

  const quickActions: QuickAction[] = [
    { id: 'portfolio', label: 'Portfolió', icon: PieChart, onClick: () => toast.info('Portfolió áttekintés...') },
    { id: 'reports', label: 'Jelentések', icon: FileText, onClick: () => toast.info('Jelentések...') },
    { id: 'analytics', label: 'Analitika', icon: BarChart3, onClick: () => toast.info('Analitika...') },
    { id: 'calendar', label: 'Események', icon: Calendar, onClick: () => toast.info('Befektetői események...') },
  ];

  const handleExport = async (format: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Exporting as ${format}`);
  };

  const isLoading = investmentsLoading || portfolioLoading;

  const investmentRows = (investments ?? []).map(inv => ({
    id: inv.id,
    asset: inv.name,
    amount: `${Number(inv.invested_amount).toLocaleString('hu-HU')} ${inv.currency}`,
    ownership: inv.ownership_pct ? `${inv.ownership_pct}%` : '-',
    value: `${Number(inv.current_value).toLocaleString('hu-HU')} ${inv.currency}`,
    return: inv.invested_amount > 0
      ? `${((Number(inv.current_value) - Number(inv.invested_amount)) / Number(inv.invested_amount) * 100).toFixed(1)}%`
      : '0%',
  }));

  const transactionRows = (transactions ?? []).map(tx => ({
    id: tx.id,
    type: tx.type === 'income' ? 'Bevétel' : tx.type === 'expense' ? 'Kiadás' : tx.type,
    amount: `${Number(tx.amount).toLocaleString('hu-HU')} ${tx.currency}`,
    description: tx.description,
    status: tx.status === 'completed' ? '✅' : tx.status === 'pending' ? '⏳' : '❌',
    date: new Date(tx.created_at).toLocaleDateString('hu-HU'),
  }));

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Befektető Workspace"
        subtitle="Befektetések és portfolió áttekintés"
        icon={Landmark}
        iconColor="text-violet-600"
        badge="Befektető"
        actions={
          <>
            <ExportMenu onExport={handleExport} formats={['pdf', 'xlsx']} />
            <NotificationBell
              notifications={notifications}
              onMarkRead={(id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))}
              onMarkAllRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
              onDismiss={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
            />
          </>
        }
      />

      {/* KPI Widgetek - valós adatokból */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatWidget
          title="Összes befektetés"
          value={isLoading ? '...' : portfolio ? `${Number(portfolio.total_invested).toLocaleString('hu-HU')} Ft` : 'Nincs adat'}
          icon={DollarSign}
          variant="info"
        />
        <StatWidget
          title="Aktuális érték"
          value={isLoading ? '...' : portfolio ? `${Number(portfolio.total_current_value).toLocaleString('hu-HU')} Ft` : 'Nincs adat'}
          icon={TrendingUp}
          trend={portfolio ? { value: Number(portfolio.total_return_pct), label: 'hozam' } : undefined}
          variant="success"
        />
        <StatWidget
          title="Éves hozam"
          value={isLoading ? '...' : portfolio ? `${portfolio.total_return_pct > 0 ? '+' : ''}${portfolio.total_return_pct}%` : 'Nincs adat'}
          icon={LineChart}
          variant={portfolio && portfolio.total_return_pct >= 0 ? 'success' : 'danger'}
        />
        <StatWidget
          title="Portfolió elemek"
          value={isLoading ? '...' : portfolio ? String(portfolio.total_investments) : '0'}
          icon={PieChart}
          variant="info"
        />
      </div>

      <QuickActions actions={quickActions} columns={4} />

      <Tabs defaultValue="portfolio" className="space-y-4">
        <TabsList>
          <TabsTrigger value="portfolio">Portfolió</TabsTrigger>
          <TabsTrigger value="transactions">Tranzakciók</TabsTrigger>
          <TabsTrigger value="documents">Dokumentumok</TabsTrigger>
        </TabsList>

        <TabsContent value="portfolio">
          <Card>
            <CardHeader>
              <CardTitle>Befektetési portfolió</CardTitle>
              <CardDescription>Valós befektetések és számított hozamok</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : investmentRows.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Még nincsenek befektetések rögzítve.</p>
              ) : (
                <DataTable
                  columns={[
                    { key: 'asset', header: 'Befektetés' },
                    { key: 'amount', header: 'Befizetett' },
                    { key: 'ownership', header: 'Részesedés' },
                    { key: 'value', header: 'Aktuális érték' },
                    { key: 'return', header: 'Hozam' },
                  ]}
                  data={investmentRows}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>Tranzakció történet</CardTitle>
              <CardDescription>Valós tranzakciók az adatbázisból</CardDescription>
            </CardHeader>
            <CardContent>
              {txLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : transactionRows.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Még nincsenek tranzakciók.</p>
              ) : (
                <DataTable
                  columns={[
                    { key: 'date', header: 'Dátum' },
                    { key: 'type', header: 'Típus' },
                    { key: 'description', header: 'Leírás' },
                    { key: 'amount', header: 'Összeg' },
                    { key: 'status', header: 'Státusz' },
                  ]}
                  data={transactionRows}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Befektetői dokumentumok</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-8">Még nincsenek dokumentumok feltöltve.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
