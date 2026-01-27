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
  Lightbulb, 
  Target, 
  TrendingUp, 
  Calendar,
  FileText,
  MessageSquare,
  ClipboardCheck,
  PresentationIcon
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * AdvisorWorkspace - Tanácsadó munkapanelje
 * 
 * Hozzáférés: Stratégiai dokumentumok, projektek, tanácsadói jelentések
 * Fő funkciók: Stratégiai tervezés, projektek követése, riportok
 */
export const AdvisorWorkspace: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Új projekt hozzárendelés',
      message: 'Digitális transzformáció projekt indult',
      type: 'info',
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
      read: false,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'new-report', label: 'Új jelentés', icon: FileText, onClick: () => toast.info('Jelentés létrehozása...') },
    { id: 'meeting', label: 'Megbeszélés', icon: Calendar, onClick: () => toast.info('Megbeszélés ütemezése...') },
    { id: 'presentation', label: 'Prezentáció', icon: PresentationIcon, onClick: () => toast.info('Prezentáció...') },
    { id: 'tasks', label: 'Feladatok', icon: ClipboardCheck, onClick: () => toast.info('Feladatok...') },
  ];

  const projects = [
    { id: '1', name: 'Digitális transzformáció', client: 'ABC Holding', status: 'Folyamatban', progress: '65%' },
    { id: '2', name: 'Költségoptimalizálás', client: 'XYZ Bank', status: 'Tervezés', progress: '20%' },
    { id: '3', name: 'Piacra lépési stratégia', client: 'StartUp Kft.', status: 'Folyamatban', progress: '80%' },
  ];

  const handleExport = async (format: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Exporting as ${format}`);
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Tanácsadó Workspace"
        subtitle="Stratégiai tanácsadás és projektek"
        icon={Lightbulb}
        iconColor="text-yellow-600"
        badge="Tanácsadó"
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
          title="Aktív projektek"
          value="6"
          icon={Target}
          variant="info"
        />
        <StatWidget
          title="Leadott jelentések"
          value="12"
          icon={FileText}
          trend={{ value: 3, label: 'e hónapban' }}
          variant="success"
        />
        <StatWidget
          title="Ügyfél elégedettség"
          value="94%"
          icon={TrendingUp}
          variant="success"
        />
        <StatWidget
          title="Következő megbeszélés"
          value="Ma 14:00"
          icon={Calendar}
          variant="warning"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={4} />

      {/* Tartalom */}
      <Tabs defaultValue="projects" className="space-y-4">
        <TabsList>
          <TabsTrigger value="projects">Projektek</TabsTrigger>
          <TabsTrigger value="reports">Jelentések</TabsTrigger>
          <TabsTrigger value="calendar">Naptár</TabsTrigger>
          <TabsTrigger value="documents">Dokumentumok</TabsTrigger>
        </TabsList>

        <TabsContent value="projects">
          <Card>
            <CardHeader>
              <CardTitle>Aktív projektek</CardTitle>
              <CardDescription>Tanácsadói projektek és állapotuk</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'name', header: 'Projekt neve' },
                  { key: 'client', header: 'Ügyfél' },
                  { key: 'status', header: 'Státusz' },
                  { key: 'progress', header: 'Haladás' },
                ]}
                data={projects}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Tanácsadói jelentések</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Elkészült és folyamatban lévő jelentések...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <CardTitle>Megbeszélés naptár</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Ütemezett megbeszélések...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Stratégiai dokumentumok</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Sablonok és referencia anyagok...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
