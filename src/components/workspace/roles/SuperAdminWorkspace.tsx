import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  WorkspaceLayout,
  DataTable,
  type QuickAction,
  type Notification,
  type WorkspaceTab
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
import { toast } from 'sonner';
import { useActivityTracker } from '@/lib/activity';
import { useFeatureFlag, Feature } from '@/lib/features';
import { usePermissionEngine } from '@/lib/permissions/engine';

/**
 * SuperAdminWorkspace - A Super Admin teljes rendszerfelügyeleti munkapanelje
 * 
 * Hozzáférés: Teljes rendszer, minden adat, minden művelet
 * Fő funkciók: Rendszerállapot, felhasználók, biztonság, audit, beállítások
 */
export const SuperAdminWorkspace: React.FC = () => {
  const { trackClick, trackExport, trackView } = useActivityTracker('workspace', 'super_admin');
  const { can } = usePermissionEngine();
  const { isEnabled: asyncExportEnabled } = useFeatureFlag('async_export');

  // Track workspace view
  useEffect(() => {
    trackView('workspace', 'super_admin');
  }, []);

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
    { 
      id: 'add-user', 
      label: 'Új felhasználó', 
      icon: UserPlus, 
      onClick: () => {
        trackClick('add_user');
        toast.info('Felhasználó létrehozása...');
      }
    },
    { 
      id: 'security-scan', 
      label: 'Biztonsági scan', 
      icon: Shield, 
      onClick: () => {
        trackClick('security_scan');
        toast.info('Biztonsági ellenőrzés...');
      }
    },
    { 
      id: 'backup', 
      label: 'Biztonsági mentés', 
      icon: Database, 
      onClick: () => {
        trackClick('backup');
        toast.info('Mentés indítása...');
      }
    },
    { 
      id: 'api-keys', 
      label: 'API kulcsok', 
      icon: FileKey, 
      onClick: () => {
        trackClick('api_keys');
        toast.info('API kulcsok kezelése...');
      }
    },
    { 
      id: 'refresh-cache', 
      label: 'Cache ürítés', 
      icon: RefreshCw, 
      onClick: () => {
        trackClick('refresh_cache');
        toast.info('Cache ürítve');
      }
    },
    { 
      id: 'lock-system', 
      label: 'Rendszer zárolás', 
      icon: Lock, 
      onClick: () => {
        trackClick('lock_system');
        toast.warning('Rendszer zárolás...');
      }, 
      variant: 'outline' 
    },
  ];

  const systemLogs = [
    { id: '1', timestamp: '10:45:23', event: 'Bejelentkezés', user: 'admin@example.com', status: 'Sikeres' },
    { id: '2', timestamp: '10:42:11', event: 'Szerepkör módosítás', user: 'user@example.com', status: 'Sikeres' },
    { id: '3', timestamp: '10:38:05', event: 'Biztonsági mentés', user: 'system', status: 'Befejezve' },
    { id: '4', timestamp: '10:35:00', event: 'API hívás', user: 'service-account', status: 'Sikeres' },
    { id: '5', timestamp: '10:30:22', event: 'Bejelentkezés', user: 'analyst@example.com', status: 'Sikertelen' },
  ];

  const handleExport = async (format: string) => {
    trackExport(format, 'system_logs', systemLogs.length);
    
    if (asyncExportEnabled) {
      toast.info('Export háttérben fut, értesítünk ha kész.');
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success(`${format.toUpperCase()} export kész!`);
    } else {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  };

  const tabs: WorkspaceTab[] = [
    {
      id: 'logs',
      label: 'Rendszer napló',
      content: (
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
      ),
    },
    {
      id: 'users',
      label: 'Felhasználók',
      content: (
        <Card>
          <CardHeader>
            <CardTitle>Felhasználó kezelés</CardTitle>
            <CardDescription>Teljes felhasználói adatbázis áttekintése</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Felhasználó kezelés panel ide kerül...</p>
          </CardContent>
        </Card>
      ),
    },
    {
      id: 'security',
      label: 'Biztonság',
      content: (
        <Card>
          <CardHeader>
            <CardTitle>Biztonsági központ</CardTitle>
            <CardDescription>Fenyegetések és biztonsági beállítások</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Biztonsági panel ide kerül...</p>
          </CardContent>
        </Card>
      ),
    },
    {
      id: 'system',
      label: 'Rendszer',
      content: (
        <Card>
          <CardHeader>
            <CardTitle>Rendszer beállítások</CardTitle>
            <CardDescription>Globális konfiguráció és karbantartás</CardDescription>
          </CardHeader>
          <CardContent>
            <Feature flag="advanced_analytics" fallback={
              <p className="text-muted-foreground">Alap rendszer beállítások...</p>
            }>
              <p className="text-muted-foreground">Haladó rendszer beállítások (Feature Flag aktív)...</p>
            </Feature>
          </CardContent>
        </Card>
      ),
    },
  ];

  return (
    <WorkspaceLayout
      title="Super Admin Workspace"
      subtitle="Teljes rendszerfelügyelet és kontroll"
      icon={Crown}
      iconColor="text-amber-600"
      badge="Super Admin"
      badgeVariant="destructive"
      kpis={[
        {
          title: 'Összes felhasználó',
          value: '2,847',
          icon: Users,
          trend: { value: 12, label: 'e hónapban' },
          variant: 'info',
        },
        {
          title: 'Aktív munkamenetek',
          value: '156',
          icon: Activity,
          trend: { value: 8, label: 'az elmúlt órában' },
          variant: 'success',
        },
        {
          title: 'Biztonsági események',
          value: '3',
          icon: AlertTriangle,
          trend: { value: -25, label: 'e héten' },
          variant: 'warning',
        },
        {
          title: 'Rendszer egészség',
          value: '99.8%',
          icon: Server,
          variant: 'success',
        },
      ]}
      quickActions={quickActions}
      quickActionColumns={3}
      tabs={tabs}
      defaultTab="logs"
      notifications={notifications}
      onNotificationRead={(id) => {
        trackClick('notification_read');
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      }}
      onNotificationDismiss={(id) => {
        trackClick('notification_dismiss');
        setNotifications(prev => prev.filter(n => n.id !== id));
      }}
      onMarkAllRead={() => {
        trackClick('notifications_mark_all_read');
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      }}
      onExport={handleExport}
      exportFormats={['csv', 'xlsx', 'json', 'pdf']}
    />
  );
};
