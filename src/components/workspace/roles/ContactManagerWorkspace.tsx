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
  Contact, 
  Users, 
  Mail, 
  Phone,
  UserPlus,
  Search,
  Tags,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * ContactManagerWorkspace - Kapcsolattartó munkapanelje
 * 
 * Hozzáférés: Kapcsolatok, ügyfélkapcsolatok, CRM funkciók
 * Fő funkciók: Kontaktok kezelése, kommunikáció, címkézés
 */
export const ContactManagerWorkspace: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Új kapcsolat hozzáadva',
      message: 'Tech Solutions Kft. sikeresen felvéve',
      type: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      read: false,
    },
    {
      id: '2',
      title: 'Emlékeztető',
      message: 'Visszahívás esedékes: Nagy Péter',
      type: 'warning',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      read: false,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'add-contact', label: 'Új kapcsolat', icon: UserPlus, onClick: () => toast.info('Kapcsolat hozzáadása...') },
    { id: 'search', label: 'Keresés', icon: Search, onClick: () => toast.info('Keresés...') },
    { id: 'send-email', label: 'Email küldés', icon: Mail, onClick: () => toast.info('Email küldése...') },
    { id: 'tags', label: 'Címkék kezelése', icon: Tags, onClick: () => toast.info('Címkék...') },
  ];

  const contacts = [
    { id: '1', name: 'Nagy Péter', company: 'ABC Kft.', email: 'nagy.peter@abc.hu', phone: '+36 20 123 4567', status: 'Aktív' },
    { id: '2', name: 'Kiss Anna', company: 'XYZ Zrt.', email: 'kiss.anna@xyz.hu', phone: '+36 30 987 6543', status: 'Aktív' },
    { id: '3', name: 'Tóth László', company: 'DEF Bt.', email: 'toth.laszlo@def.hu', phone: '+36 70 456 7890', status: 'Inaktív' },
    { id: '4', name: 'Szabó Éva', company: 'GHI Kft.', email: 'szabo.eva@ghi.hu', phone: '+36 20 321 0987', status: 'Aktív' },
  ];

  const handleExport = async (format: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Exporting as ${format}`);
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Kapcsolattartó Workspace"
        subtitle="Kontaktok és ügyfélkapcsolatok kezelése"
        icon={Contact}
        iconColor="text-orange-600"
        badge="Kapcsolattartó"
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
          title="Összes kapcsolat"
          value="487"
          icon={Users}
          trend={{ value: 12, label: 'új e hónapban' }}
          variant="info"
        />
        <StatWidget
          title="Aktív kapcsolatok"
          value="342"
          icon={Contact}
          variant="success"
        />
        <StatWidget
          title="Küldött emailek"
          value="156"
          icon={Mail}
          trend={{ value: 8, label: 'e héten' }}
          variant="info"
        />
        <StatWidget
          title="Hívások"
          value="45"
          icon={Phone}
          variant="info"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={4} />

      {/* Tartalom */}
      <Tabs defaultValue="contacts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="contacts">Kapcsolatok</TabsTrigger>
          <TabsTrigger value="companies">Cégek</TabsTrigger>
          <TabsTrigger value="communications">Kommunikáció</TabsTrigger>
          <TabsTrigger value="tags">Címkék</TabsTrigger>
        </TabsList>

        <TabsContent value="contacts">
          <Card>
            <CardHeader>
              <CardTitle>Kapcsolatok listája</CardTitle>
              <CardDescription>Összes kontakt keresése és kezelése</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'name', header: 'Név' },
                  { key: 'company', header: 'Cég' },
                  { key: 'email', header: 'Email' },
                  { key: 'phone', header: 'Telefon' },
                  { key: 'status', header: 'Státusz' },
                ]}
                data={contacts}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="companies">
          <Card>
            <CardHeader>
              <CardTitle>Cégek</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Cég nyilvántartás...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communications">
          <Card>
            <CardHeader>
              <CardTitle>Kommunikációs napló</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Emailek, hívások, találkozók...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tags">
          <Card>
            <CardHeader>
              <CardTitle>Címke kezelés</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Kapcsolat címkék és csoportok...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
