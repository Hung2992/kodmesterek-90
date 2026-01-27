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
  Handshake, 
  Building2, 
  FileText, 
  TrendingUp,
  Mail,
  Calendar,
  Users,
  Trophy,
  Briefcase
} from 'lucide-react';
import { toast } from 'sonner';
import { WorkerCard, ContractList } from '@/components/workforce';
import { useWorkforce } from '@/hooks/useWorkforce';

/**
 * PartnerWorkspace - Partner cégek munkapanelje
 * 
 * Hozzáférés: Partnerségi adatok, közös projektek, jutalékok
 * Fő funkciók: Partnerségi együttműködés, referálások, közös dokumentumok
 */
export const PartnerWorkspace: React.FC = () => {
  const { workers, contracts } = useWorkforce();
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Új referálási jutalék',
      message: 'Sikeres referálás után 50,000 Ft jutalék jóváírva',
      type: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      read: false,
    },
  ]);

  const quickActions: QuickAction[] = [
    { id: 'new-referral', label: 'Új referálás', icon: Users, onClick: () => toast.info('Referálás...') },
    { id: 'contact', label: 'Kapcsolatfelvétel', icon: Mail, onClick: () => toast.info('Kapcsolatfelvétel...') },
    { id: 'documents', label: 'Közös dokumentumok', icon: FileText, onClick: () => toast.info('Dokumentumok...') },
    { id: 'meeting', label: 'Megbeszélés', icon: Calendar, onClick: () => toast.info('Megbeszélés ütemezése...') },
  ];

  const referrals = [
    { id: '1', company: 'Új Ügyfél Kft.', status: 'Sikeres', commission: '50,000 Ft', date: '2024-01-10' },
    { id: '2', company: 'Tech Start Zrt.', status: 'Folyamatban', commission: '-', date: '2024-01-08' },
    { id: '3', company: 'Design Studio Bt.', status: 'Sikeres', commission: '35,000 Ft', date: '2024-01-02' },
  ];

  const handleExport = async (format: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Exporting as ${format}`);
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Partner Workspace"
        subtitle="Partnerségi együttműködés és referálások"
        icon={Handshake}
        iconColor="text-teal-600"
        badge="Partner"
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
          title="Sikeres referálások"
          value="23"
          icon={Trophy}
          trend={{ value: 15, label: 'e negyedévben' }}
          variant="success"
        />
        <StatWidget
          title="Aktív projektek"
          value="4"
          icon={Building2}
          variant="info"
        />
        <StatWidget
          title="Összes jutalék"
          value="485,000 Ft"
          icon={TrendingUp}
          trend={{ value: 20, label: 'e hónapban' }}
          variant="success"
        />
        <StatWidget
          title="Közös dokumentumok"
          value="12"
          icon={FileText}
          variant="info"
        />
      </div>

      {/* Gyors műveletek */}
      <QuickActions actions={quickActions} columns={4} />

      {/* Tartalom */}
      <Tabs defaultValue="referrals" className="space-y-4">
        <TabsList>
          <TabsTrigger value="referrals">Referálások</TabsTrigger>
          <TabsTrigger value="contractors">Alvállalkozók</TabsTrigger>
          <TabsTrigger value="projects">Közös projektek</TabsTrigger>
          <TabsTrigger value="documents">Dokumentumok</TabsTrigger>
          <TabsTrigger value="commissions">Jutalékok</TabsTrigger>
        </TabsList>

        <TabsContent value="referrals">
          <Card>
            <CardHeader>
              <CardTitle>Referálások</CardTitle>
              <CardDescription>Ajánlott ügyfelek és státuszuk</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'company', header: 'Cég neve' },
                  { key: 'status', header: 'Státusz' },
                  { key: 'commission', header: 'Jutalék' },
                  { key: 'date', header: 'Dátum' },
                ]}
                data={referrals}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contractors">
          <Card>
            <CardHeader>
              <CardTitle>Alvállalkozók</CardTitle>
              <CardDescription>Partner cégek és alvállalkozók</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {workers.filter(w => w.type === 'contractor').map(worker => (
                <WorkerCard
                  key={worker.id}
                  worker={worker}
                  compact
                  onViewProfile={() => toast.info(`Profil: ${worker.firstName} ${worker.lastName}`)}
                  onContact={() => toast.info(`Email: ${worker.email}`)}
                />
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects">
          <Card>
            <CardHeader>
              <CardTitle>Közös projektek</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Együttműködési projektek...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Megosztott dokumentumok</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Partner anyagok és sablonok...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commissions">
          <Card>
            <CardHeader>
              <CardTitle>Jutalék áttekintés</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Jutalék összesítő...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
