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
  Scale, 
  FileText, 
  Gavel, 
  AlertTriangle,
  FilePlus,
  Search,
  Clock,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * LegalWorkspace - Jogi szakértő munkapanelje
 * 
 * Hozzáférés: Szerződések, jogi dokumentumok, compliance
 * Fő funkciók: Szerződés kezelés, jogi vélemények, határidők
 */
export const LegalWorkspace: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Szerződés lejár',
      message: 'ABC Kft. szerződése 7 napon belül lejár',
      type: 'warning',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      read: false,
    },
    {
      id: '2',
      title: 'Új aláírási kérelem',
      message: 'Partnerségi szerződés aláírásra vár',
      type: 'info',
      timestamp: new Date(Date.now() - 1000 * 60 * 120),
      read: false,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'new-contract', label: 'Új szerződés', icon: FilePlus, onClick: () => toast.info('Szerződés létrehozása...') },
    { id: 'search-docs', label: 'Dokumentum keresés', icon: Search, onClick: () => toast.info('Keresés...') },
    { id: 'deadlines', label: 'Határidők', icon: Clock, onClick: () => toast.info('Határidők...') },
    { id: 'approval', label: 'Jóváhagyások', icon: CheckCircle, onClick: () => toast.info('Jóváhagyások...') },
  ];

  const contracts = [
    { id: '1', name: 'Szolgáltatási szerződés - ABC Kft.', type: 'Szolgáltatási', status: 'Aktív', expires: '2024-02-15' },
    { id: '2', name: 'NDA - XYZ Zrt.', type: 'Titoktartási', status: 'Aláírásra vár', expires: '-' },
    { id: '3', name: 'Bérleti szerződés - Irodaház', type: 'Bérleti', status: 'Aktív', expires: '2024-12-31' },
    { id: '4', name: 'Partnerségi megállapodás - DEF Kft.', type: 'Partnerségi', status: 'Tervezet', expires: '-' },
  ];

  const handleExport = async (format: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Exporting as ${format}`);
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Jogi Workspace"
        subtitle="Szerződések és jogi dokumentumok kezelése"
        icon={Scale}
        iconColor="text-indigo-600"
        badge="Jogi"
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
          title="Aktív szerződések"
          value="47"
          icon={FileText}
          variant="info"
        />
        <StatWidget
          title="Aláírásra vár"
          value="5"
          icon={Gavel}
          variant="warning"
        />
        <StatWidget
          title="Közeli lejáratok"
          value="3"
          icon={Clock}
          variant="danger"
        />
        <StatWidget
          title="Compliance státusz"
          value="98%"
          icon={CheckCircle}
          variant="success"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={4} />

      {/* Tartalom */}
      <Tabs defaultValue="contracts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="contracts">Szerződések</TabsTrigger>
          <TabsTrigger value="templates">Sablonok</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="deadlines">Határidők</TabsTrigger>
        </TabsList>

        <TabsContent value="contracts">
          <Card>
            <CardHeader>
              <CardTitle>Szerződés nyilvántartás</CardTitle>
              <CardDescription>Aktív és archivált szerződések</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'name', header: 'Szerződés neve' },
                  { key: 'type', header: 'Típus' },
                  { key: 'status', header: 'Státusz' },
                  { key: 'expires', header: 'Lejárat' },
                ]}
                data={contracts}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Szerződés sablonok</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Szabványos szerződés minták...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance">
          <Card>
            <CardHeader>
              <CardTitle>Compliance követés</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Jogszabályi megfelelőség...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deadlines">
          <Card>
            <CardHeader>
              <CardTitle>Határidő naptár</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Fontos dátumok és emlékeztetők...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
