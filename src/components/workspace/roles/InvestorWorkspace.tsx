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
  LineChart
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * InvestorWorkspace - Befektető munkapanelje
 * 
 * Hozzáférés: Befektetési adatok, pénzügyi jelentések, portfolió
 * Fő funkciók: Portfolió áttekintés, hozamok, dokumentumok
 */
export const InvestorWorkspace: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Negyedéves jelentés elérhető',
      message: 'Q4 2023 pénzügyi jelentés letölthető',
      type: 'info',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      read: false,
    },
    {
      id: '2',
      title: 'Osztalék jóváírás',
      message: 'Éves osztalék jóváírva a számládon',
      type: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48),
      read: false,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'portfolio', label: 'Portfolió', icon: PieChart, onClick: () => toast.info('Portfolió áttekintés...') },
    { id: 'reports', label: 'Jelentések', icon: FileText, onClick: () => toast.info('Jelentések...') },
    { id: 'analytics', label: 'Analitika', icon: BarChart3, onClick: () => toast.info('Analitika...') },
    { id: 'calendar', label: 'Események', icon: Calendar, onClick: () => toast.info('Befektetői események...') },
  ];

  const investments = [
    { id: '1', asset: 'A sorozat', amount: '10,000,000 Ft', ownership: '2.5%', value: '12,500,000 Ft', return: '+25%' },
    { id: '2', asset: 'Konvertibilis kötvény', amount: '5,000,000 Ft', ownership: '-', value: '5,250,000 Ft', return: '+5%' },
    { id: '3', asset: 'B sorozat', amount: '15,000,000 Ft', ownership: '1.8%', value: '18,000,000 Ft', return: '+20%' },
  ];

  const handleExport = async (format: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Exporting as ${format}`);
  };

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

      {/* KPI Widgetek */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatWidget
          title="Összes befektetés"
          value="30,000,000 Ft"
          icon={DollarSign}
          variant="info"
        />
        <StatWidget
          title="Aktuális érték"
          value="35,750,000 Ft"
          icon={TrendingUp}
          trend={{ value: 19, label: 'hozam' }}
          variant="success"
        />
        <StatWidget
          title="Éves hozam"
          value="+19.2%"
          icon={LineChart}
          variant="success"
        />
        <StatWidget
          title="Portfolió elemek"
          value="3"
          icon={PieChart}
          variant="info"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={4} />

      {/* Tartalom */}
      <Tabs defaultValue="portfolio" className="space-y-4">
        <TabsList>
          <TabsTrigger value="portfolio">Portfolió</TabsTrigger>
          <TabsTrigger value="reports">Jelentések</TabsTrigger>
          <TabsTrigger value="documents">Dokumentumok</TabsTrigger>
          <TabsTrigger value="events">Események</TabsTrigger>
        </TabsList>

        <TabsContent value="portfolio">
          <Card>
            <CardHeader>
              <CardTitle>Befektetési portfolió</CardTitle>
              <CardDescription>Aktuális befektetések és hozamok</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'asset', header: 'Befektetés' },
                  { key: 'amount', header: 'Befizetett' },
                  { key: 'ownership', header: 'Részesedés' },
                  { key: 'value', header: 'Aktuális érték' },
                  { key: 'return', header: 'Hozam' },
                ]}
                data={investments}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Pénzügyi jelentések</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Negyedéves és éves jelentések...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Befektetői dokumentumok</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Szerződések, tájékoztatók...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events">
          <Card>
            <CardHeader>
              <CardTitle>Befektetői események</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Közelgő befektetői találkozók...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
