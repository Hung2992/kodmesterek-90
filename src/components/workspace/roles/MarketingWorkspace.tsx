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
  Megaphone, 
  TrendingUp, 
  Users, 
  Mail,
  BarChart3,
  Target,
  Send,
  PieChart,
  Calendar
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * MarketingWorkspace - Marketing csapat munkapanelje
 * 
 * Hozzáférés: Kampányok, lead-ek, email marketing, analitika
 * Fő funkciók: Kampány kezelés, konverziók, feliratkozók
 */
export const MarketingWorkspace: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Kampány befejeződött',
      message: 'A "Nyári akció" kampány sikeresen lezárult',
      type: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      read: false,
    },
    {
      id: '2',
      title: 'Új lead',
      message: '15 új feliratkozó az elmúlt órában',
      type: 'info',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      read: false,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'new-campaign', label: 'Új kampány', icon: Megaphone, onClick: () => toast.info('Kampány létrehozása...') },
    { id: 'send-email', label: 'Email küldés', icon: Send, onClick: () => toast.info('Email küldése...') },
    { id: 'analytics', label: 'Analitika', icon: BarChart3, onClick: () => toast.info('Analitika...') },
    { id: 'schedule', label: 'Ütemezés', icon: Calendar, onClick: () => toast.info('Ütemezés...') },
  ];

  const campaigns = [
    { id: '1', name: 'Nyári akció', status: 'Aktív', reach: '12,450', conversion: '4.2%', budget: '250,000 Ft' },
    { id: '2', name: 'Hírlevél - Június', status: 'Ütemezve', reach: '-', conversion: '-', budget: '50,000 Ft' },
    { id: '3', name: 'Tavaszi kampány', status: 'Befejezett', reach: '8,900', conversion: '3.8%', budget: '180,000 Ft' },
  ];

  const handleExport = async (format: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Exporting as ${format}`);
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Marketing Workspace"
        subtitle="Kampányok és lead kezelés"
        icon={Megaphone}
        iconColor="text-pink-600"
        badge="Marketing"
        actions={
          <>
            <ExportMenu onExport={handleExport} />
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
          title="Összes lead"
          value="3,456"
          icon={Users}
          trend={{ value: 18, label: 'e hónapban' }}
          variant="info"
        />
        <StatWidget
          title="Konverziós ráta"
          value="4.2%"
          icon={Target}
          trend={{ value: 0.5, label: 'a múlt héthez' }}
          variant="success"
        />
        <StatWidget
          title="Aktív kampányok"
          value="5"
          icon={Megaphone}
          variant="warning"
        />
        <StatWidget
          title="Email megnyitási arány"
          value="32%"
          icon={Mail}
          trend={{ value: 5, label: 'javulás' }}
          variant="success"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={4} />

      {/* Tartalom */}
      <Tabs defaultValue="campaigns" className="space-y-4">
        <TabsList>
          <TabsTrigger value="campaigns">Kampányok</TabsTrigger>
          <TabsTrigger value="leads">Leadek</TabsTrigger>
          <TabsTrigger value="analytics">Analitika</TabsTrigger>
          <TabsTrigger value="email">Email marketing</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns">
          <Card>
            <CardHeader>
              <CardTitle>Kampányok</CardTitle>
              <CardDescription>Aktív és korábbi marketing kampányok</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'name', header: 'Kampány neve' },
                  { key: 'status', header: 'Státusz' },
                  { key: 'reach', header: 'Elérés' },
                  { key: 'conversion', header: 'Konverzió' },
                  { key: 'budget', header: 'Költségvetés' },
                ]}
                data={campaigns}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leads">
          <Card>
            <CardHeader>
              <CardTitle>Lead lista</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Lead kezelés ide kerül...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Marketing analitika</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Grafikonok és statisztikák...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle>Email kampányok</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Hírlevelek és email sablonok...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
