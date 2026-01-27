import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  WorkspaceHeader, 
  StatWidget, 
  QuickActions, 
  NotificationBell,
  DataTable,
  type QuickAction,
  type Notification 
} from '../shared';
import { 
  Eye, 
  MessageSquare, 
  Flag, 
  AlertTriangle,
  Ban,
  CheckCircle,
  Search,
  FileWarning
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * ModeratorWorkspace - Moderátor felhasználók munkapanelje
 * 
 * Hozzáférés: Tartalom moderálás, felhasználói jelentések kezelése
 * Fő funkciók: Bejelentések, tartalom ellenőrzés, figyelmeztetések
 */
export const ModeratorWorkspace: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Új bejelentés',
      message: 'Szabálysértő tartalom jelentve',
      type: 'warning',
      timestamp: new Date(Date.now() - 1000 * 60 * 10),
      read: false,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'review-queue', label: 'Ellenőrzési sor', icon: Eye, onClick: () => toast.info('Ellenőrzési sor...') },
    { id: 'reports', label: 'Bejelentések', icon: Flag, onClick: () => toast.info('Bejelentések...') },
    { id: 'search-content', label: 'Tartalom keresés', icon: Search, onClick: () => toast.info('Keresés...') },
    { id: 'warnings', label: 'Figyelmeztetések', icon: AlertTriangle, onClick: () => toast.info('Figyelmeztetések...') },
  ];

  const reportedContent = [
    { id: '1', type: 'Hozzászólás', reported_by: 'user1@example.com', reason: 'Spam', status: 'Várakozik', created: '15 perce' },
    { id: '2', type: 'Profil', reported_by: 'user2@example.com', reason: 'Sértő tartalom', status: 'Vizsgálat alatt', created: '1 órája' },
    { id: '3', type: 'Hozzászólás', reported_by: 'user3@example.com', reason: 'Zaklatás', status: 'Várakozik', created: '2 órája' },
  ];

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Moderátor Workspace"
        subtitle="Tartalom ellenőrzés és moderálás"
        icon={Eye}
        iconColor="text-purple-600"
        badge="Moderátor"
        actions={
          <NotificationBell
            notifications={notifications}
            onMarkRead={(id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))}
            onMarkAllRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
            onDismiss={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
          />
        }
      />

      {/* KPI Widgetek */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatWidget
          title="Várakozó bejelentések"
          value="8"
          icon={Flag}
          variant="warning"
        />
        <StatWidget
          title="Mai ellenőrzések"
          value="45"
          icon={CheckCircle}
          trend={{ value: 20, label: 'a tegnapi naphoz' }}
          variant="success"
        />
        <StatWidget
          title="Kiadott figyelmeztetések"
          value="3"
          icon={FileWarning}
          variant="info"
        />
        <StatWidget
          title="Tiltott fiókok"
          value="1"
          icon={Ban}
          variant="danger"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={4} />

      {/* Tartalom */}
      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList>
          <TabsTrigger value="reports">Bejelentések</TabsTrigger>
          <TabsTrigger value="queue">Ellenőrzési sor</TabsTrigger>
          <TabsTrigger value="history">Előzmények</TabsTrigger>
        </TabsList>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Aktív bejelentések</CardTitle>
              <CardDescription>Felhasználók által jelentett tartalmak</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'type', header: 'Típus' },
                  { key: 'reported_by', header: 'Bejelentő' },
                  { key: 'reason', header: 'Ok' },
                  { key: 'status', header: 'Státusz' },
                  { key: 'created', header: 'Idő' },
                ]}
                data={reportedContent}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="queue">
          <Card>
            <CardHeader>
              <CardTitle>Ellenőrzési sor</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Ellenőrzésre váró tartalmak...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Moderációs előzmények</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Korábbi döntések...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
