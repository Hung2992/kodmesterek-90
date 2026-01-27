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
  ShieldCheck, 
  Users, 
  FileText, 
  BarChart3,
  UserPlus,
  Settings,
  Mail,
  CheckCircle,
  Clock,
  AlertCircle,
  Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { WorkerSearch, WorkerCard } from '@/components/workforce';
import { useWorkforce } from '@/hooks/useWorkforce';

/**
 * AdminWorkspace - Admin felhasználók munkapanelje
 * 
 * Hozzáférés: Felhasználók kezelése, jelentések, tartalom moderálás
 * Korlátok: Nem módosíthatja a rendszerbeállításokat, nem törölhet super_admin-t
 */
export const AdminWorkspace: React.FC = () => {
  const { filteredWorkers, filter, setFilter } = useWorkforce();
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Új regisztráció',
      message: '5 új felhasználó regisztrált az elmúlt órában',
      type: 'info',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      read: false,
    },
    {
      id: '2',
      title: 'Jelentés generálva',
      message: 'A heti összefoglaló elkészült',
      type: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
      read: false,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'add-user', label: 'Új felhasználó', icon: UserPlus, onClick: () => toast.info('Felhasználó létrehozása...') },
    { id: 'send-email', label: 'Email küldés', icon: Mail, onClick: () => toast.info('Email küldése...') },
    { id: 'reports', label: 'Jelentések', icon: BarChart3, onClick: () => toast.info('Jelentések...') },
    { id: 'settings', label: 'Beállítások', icon: Settings, onClick: () => toast.info('Beállítások...') },
  ];

  const pendingTasks = [
    { id: '1', task: 'Felhasználói kérelem jóváhagyása', user: 'kovacs.peter@example.com', priority: 'Magas', created: '2 órája' },
    { id: '2', task: 'Tartalommoderáció', user: 'kiss.anna@example.com', priority: 'Közepes', created: '4 órája' },
    { id: '3', task: 'Hozzáférés kérelem', user: 'nagy.istvan@example.com', priority: 'Alacsony', created: '1 napja' },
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
        title="Admin Workspace"
        subtitle="Felhasználók és tartalom kezelése"
        icon={ShieldCheck}
        iconColor="text-blue-600"
        badge="Admin"
        actions={
          <>
            <ExportMenu onExport={handleExport} />
            <NotificationBell
              notifications={notifications}
              onMarkRead={handleMarkRead}
              onMarkAllRead={handleMarkAllRead}
              onDismiss={handleDismiss}
            />
          </>
        }
      />

      {/* KPI Widgetek */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatWidget
          title="Aktív felhasználók"
          value="1,234"
          icon={Users}
          trend={{ value: 5, label: 'e héten' }}
          variant="info"
        />
        <StatWidget
          title="Várakozó feladatok"
          value="12"
          icon={Clock}
          variant="warning"
        />
        <StatWidget
          title="Jóváhagyott kérelmek"
          value="89"
          icon={CheckCircle}
          trend={{ value: 15, label: 'e hónapban' }}
          variant="success"
        />
        <StatWidget
          title="Nyitott hibajegyek"
          value="3"
          icon={AlertCircle}
          variant="danger"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={4} />

      {/* Fő tartalmi rész */}
      <Tabs defaultValue="tasks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="tasks">Feladatok</TabsTrigger>
          <TabsTrigger value="users">Felhasználók</TabsTrigger>
          <TabsTrigger value="workforce">Munkaerők</TabsTrigger>
          <TabsTrigger value="reports">Jelentések</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks">
          <Card>
            <CardHeader>
              <CardTitle>Várakozó feladatok</CardTitle>
              <CardDescription>Jóváhagyásra váró kérelmek és teendők</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'task', header: 'Feladat' },
                  { key: 'user', header: 'Felhasználó' },
                  { key: 'priority', header: 'Prioritás' },
                  { key: 'created', header: 'Létrehozva' },
                ]}
                data={pendingTasks}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Felhasználók</CardTitle>
              <CardDescription>Felhasználói fiókok kezelése</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Felhasználó lista ide kerül...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workforce">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <WorkerSearch
                filter={filter}
                onFilterChange={setFilter}
                totalResults={filteredWorkers.length}
              />
            </div>
            <div className="lg:col-span-2 space-y-4">
              {filteredWorkers.slice(0, 5).map(worker => (
                <WorkerCard
                  key={worker.id}
                  worker={worker}
                  onViewProfile={() => toast.info(`Profil: ${worker.firstName} ${worker.lastName}`)}
                  onContact={() => toast.info(`Email: ${worker.email}`)}
                />
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Jelentések</CardTitle>
              <CardDescription>Rendszer és felhasználói statisztikák</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Jelentések ide kerülnek...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
