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
  Crown, 
  Users, 
  Shield, 
  Activity, 
  Database, 
  Settings,
  UserPlus,
  FileKey,
  RefreshCw,
  Lock,
  AlertTriangle,
  Server
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

/**
 * SuperAdminWorkspace - A Super Admin teljes rendszerfelügyeleti munkapanelje
 * 
 * Hozzáférés: Teljes rendszer, minden adat, minden művelet
 * Fő funkciók: Rendszerállapot, felhasználók, biztonság, audit, beállítások
 */
export const SuperAdminWorkspace: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Kritikus biztonsági figyelmeztetés',
      message: 'Szokatlan bejelentkezési kísérlet észlelve az admin fiókra',
      type: 'warning',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      read: false,
    },
    {
      id: '2',
      title: 'Adatbázis biztonsági mentés kész',
      message: 'Az automatikus mentés sikeresen befejeződött',
      type: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      read: false,
    },
    {
      id: '3',
      title: 'Új szerepkör kérelem',
      message: '3 felhasználó vár admin jóváhagyásra',
      type: 'info',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      read: true,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'add-user', label: 'Új felhasználó', icon: UserPlus, onClick: () => toast.info('Felhasználó létrehozása...') },
    { id: 'security-scan', label: 'Biztonsági scan', icon: Shield, onClick: () => toast.info('Biztonsági ellenőrzés...') },
    { id: 'backup', label: 'Biztonsági mentés', icon: Database, onClick: () => toast.info('Mentés indítása...') },
    { id: 'api-keys', label: 'API kulcsok', icon: FileKey, onClick: () => toast.info('API kulcsok kezelése...') },
    { id: 'refresh-cache', label: 'Cache ürítés', icon: RefreshCw, onClick: () => toast.info('Cache ürítve') },
    { id: 'lock-system', label: 'Rendszer zárolás', icon: Lock, onClick: () => toast.warning('Rendszer zárolás...'), variant: 'outline' },
  ];

  const systemLogs = [
    { id: '1', timestamp: '10:45:23', event: 'Bejelentkezés', user: 'admin@example.com', status: 'Sikeres' },
    { id: '2', timestamp: '10:42:11', event: 'Szerepkör módosítás', user: 'user@example.com', status: 'Sikeres' },
    { id: '3', timestamp: '10:38:05', event: 'Biztonsági mentés', user: 'system', status: 'Befejezve' },
    { id: '4', timestamp: '10:35:00', event: 'API hívás', user: 'service-account', status: 'Sikeres' },
    { id: '5', timestamp: '10:30:22', event: 'Bejelentkezés', user: 'analyst@example.com', status: 'Sikertelen' },
  ];

  const handleMarkRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleDismiss = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleExport = async (format: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Exporting as ${format}`);
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Super Admin Workspace"
        subtitle="Teljes rendszerfelügyelet és kontroll"
        icon={Crown}
        iconColor="text-amber-600"
        badge="Super Admin"
        badgeVariant="destructive"
        actions={
          <>
            <ExportMenu onExport={handleExport} formats={['csv', 'xlsx', 'json', 'pdf']} />
            <NotificationBell
              notifications={notifications}
              onMarkRead={handleMarkRead}
              onMarkAllRead={handleMarkAllRead}
              onDismiss={handleDismiss}
            />
            <Button variant="outline" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </>
        }
      />

      {/* KPI Widgetek */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatWidget
          title="Összes felhasználó"
          value="2,847"
          icon={Users}
          trend={{ value: 12, label: 'e hónapban' }}
          variant="info"
        />
        <StatWidget
          title="Aktív munkamenetek"
          value="156"
          icon={Activity}
          trend={{ value: 8, label: 'az elmúlt órában' }}
          variant="success"
        />
        <StatWidget
          title="Biztonsági események"
          value="3"
          icon={AlertTriangle}
          trend={{ value: -25, label: 'e héten' }}
          variant="warning"
        />
        <StatWidget
          title="Rendszer egészség"
          value="99.8%"
          icon={Server}
          variant="success"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={3} />

      {/* Részletes nézetek */}
      <Tabs defaultValue="logs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="logs">Rendszer napló</TabsTrigger>
          <TabsTrigger value="users">Felhasználók</TabsTrigger>
          <TabsTrigger value="security">Biztonság</TabsTrigger>
          <TabsTrigger value="system">Rendszer</TabsTrigger>
        </TabsList>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>Legutóbbi rendszeresemények</CardTitle>
              <CardDescription>Valós idejű rendszer aktivitás nyomon követése</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'timestamp', header: 'Időpont' },
                  { key: 'event', header: 'Esemény' },
                  { key: 'user', header: 'Felhasználó' },
                  { key: 'status', header: 'Státusz' },
                ]}
                data={systemLogs}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Felhasználó kezelés</CardTitle>
              <CardDescription>Teljes felhasználói adatbázis áttekintése</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Felhasználó kezelés panel ide kerül...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Biztonsági központ</CardTitle>
              <CardDescription>Fenyegetések és biztonsági beállítások</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Biztonsági panel ide kerül...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle>Rendszer beállítások</CardTitle>
              <CardDescription>Globális konfiguráció és karbantartás</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Rendszer beállítások ide kerülnek...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
