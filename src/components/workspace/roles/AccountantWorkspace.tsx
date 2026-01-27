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
  Calculator, 
  Receipt, 
  FileSpreadsheet, 
  TrendingUp,
  DollarSign,
  PiggyBank,
  FileText,
  Calendar
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * AccountantWorkspace - Könyvelő munkapanelje
 * 
 * Hozzáférés: Pénzügyi tranzakciók, számlák, jelentések
 * Fő funkciók: Könyvelés, számlázás, pénzügyi riportok, adóügyek
 */
export const AccountantWorkspace: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Esedékes számla',
      message: '3 számla esedékessége holnap lejár',
      type: 'warning',
      timestamp: new Date(Date.now() - 1000 * 60 * 20),
      read: false,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'new-invoice', label: 'Új számla', icon: Receipt, onClick: () => toast.info('Számla létrehozása...') },
    { id: 'report', label: 'Pénzügyi riport', icon: FileSpreadsheet, onClick: () => toast.info('Riport generálása...') },
    { id: 'reconcile', label: 'Egyeztetés', icon: Calculator, onClick: () => toast.info('Egyeztetés...') },
    { id: 'tax-report', label: 'Adó jelentés', icon: FileText, onClick: () => toast.info('Adó jelentés...') },
  ];

  const recentTransactions = [
    { id: '1', date: '2024-01-15', description: 'Szolgáltatási díj - ABC Kft.', amount: '450,000 Ft', type: 'Bevétel', status: 'Könyvelve' },
    { id: '2', date: '2024-01-14', description: 'Irodabérleti díj', amount: '-180,000 Ft', type: 'Kiadás', status: 'Könyvelve' },
    { id: '3', date: '2024-01-14', description: 'Szoftver licensz', amount: '-95,000 Ft', type: 'Kiadás', status: 'Függőben' },
    { id: '4', date: '2024-01-13', description: 'Tanácsadási díj - XYZ Zrt.', amount: '320,000 Ft', type: 'Bevétel', status: 'Könyvelve' },
  ];

  const handleExport = async (format: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Exporting as ${format}`);
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Könyvelő Workspace"
        subtitle="Pénzügyi nyilvántartás és könyvelés"
        icon={Calculator}
        iconColor="text-emerald-600"
        badge="Könyvelő"
        actions={
          <>
            <ExportMenu onExport={handleExport} formats={['csv', 'xlsx', 'pdf']} />
            <NotificationBell
              notifications={notifications}
              onMarkRead={(id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))}
              onMarkAllRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
              onDismiss={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
            />
          </>
        }
      />

      {/* KPI Widgetek */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatWidget
          title="Havi bevétel"
          value="2,450,000 Ft"
          icon={TrendingUp}
          trend={{ value: 12, label: 'előző hónaphoz' }}
          variant="success"
        />
        <StatWidget
          title="Havi kiadás"
          value="890,000 Ft"
          icon={DollarSign}
          trend={{ value: -5, label: 'előző hónaphoz' }}
          variant="info"
        />
        <StatWidget
          title="Nyitott számlák"
          value="8"
          icon={Receipt}
          variant="warning"
        />
        <StatWidget
          title="Egyenleg"
          value="5,670,000 Ft"
          icon={PiggyBank}
          variant="success"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={4} />

      {/* Tartalom */}
      <Tabs defaultValue="transactions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="transactions">Tranzakciók</TabsTrigger>
          <TabsTrigger value="invoices">Számlák</TabsTrigger>
          <TabsTrigger value="reports">Jelentések</TabsTrigger>
          <TabsTrigger value="tax">Adóügyek</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>Legutóbbi tranzakciók</CardTitle>
              <CardDescription>Pénzmozgások és könyvelési tételek</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'date', header: 'Dátum' },
                  { key: 'description', header: 'Leírás' },
                  { key: 'amount', header: 'Összeg' },
                  { key: 'type', header: 'Típus' },
                  { key: 'status', header: 'Státusz' },
                ]}
                data={recentTransactions}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <Card>
            <CardHeader>
              <CardTitle>Számla kezelés</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Kimenő és bejövő számlák...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Pénzügyi jelentések</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Mérleg, eredménykimutatás...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tax">
          <Card>
            <CardHeader>
              <CardTitle>Adóügyek</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">ÁFA, társasági adó, járulékok...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
