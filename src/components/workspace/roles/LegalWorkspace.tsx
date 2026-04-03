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
  CheckCircle,
  Inbox
} from 'lucide-react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const LegalWorkspace: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const { data: contracts } = useQuery({
    queryKey: ['legal-workspace-contracts'],
    queryFn: async () => {
      const { data } = await supabase
        .from('contracts')
        .select('id, title, type, status, expiry_date')
        .order('created_at', { ascending: false });
      return (data ?? []).map(c => ({
        id: c.id,
        name: c.title,
        type: c.type ?? '-',
        status: c.status === 'active' ? 'Aktív' : c.status === 'draft' ? 'Tervezet' : c.status ?? '-',
        expires: c.expiry_date ?? '-',
      }));
    },
  });

  const activeCount = contracts?.filter(c => c.status === 'Aktív').length ?? 0;
  const pendingCount = contracts?.filter(c => c.status === 'Tervezet').length ?? 0;
  const expiringCount = contracts?.filter(c => {
    if (c.expires === '-') return false;
    const diff = (new Date(c.expires).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 30;
  }).length ?? 0;

  const quickActions: QuickAction[] = [
    { id: 'new-contract', label: 'Új szerződés', icon: FilePlus, onClick: () => toast.info('Szerződés létrehozása...') },
    { id: 'search-docs', label: 'Dokumentum keresés', icon: Search, onClick: () => toast.info('Keresés...') },
    { id: 'deadlines', label: 'Határidők', icon: Clock, onClick: () => toast.info('Határidők...') },
    { id: 'approval', label: 'Jóváhagyások', icon: CheckCircle, onClick: () => toast.info('Jóváhagyások...') },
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatWidget title="Aktív szerződések" value={String(activeCount)} icon={FileText} variant="info" />
        <StatWidget title="Aláírásra vár" value={String(pendingCount)} icon={Gavel} variant="warning" />
        <StatWidget title="Közeli lejáratok" value={String(expiringCount)} icon={Clock} variant="danger" />
        <StatWidget title="Összes szerződés" value={String(contracts?.length ?? 0)} icon={CheckCircle} variant="success" />
      </div>

      <QuickActions actions={quickActions} columns={4} />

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
              {!contracts || contracts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Inbox className="h-10 w-10 mb-2 opacity-40" />
                  <p className="text-sm">Nincs szerződés az adatbázisban</p>
                </div>
              ) : (
                <DataTable
                  columns={[
                    { key: 'name', header: 'Szerződés neve' },
                    { key: 'type', header: 'Típus' },
                    { key: 'status', header: 'Státusz' },
                    { key: 'expires', header: 'Lejárat' },
                  ]}
                  data={contracts}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <Card>
            <CardHeader><CardTitle>Szerződés sablonok</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground">Nincs elérhető sablon</p></CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance">
          <Card>
            <CardHeader><CardTitle>Compliance követés</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground">Nincs compliance adat</p></CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deadlines">
          <Card>
            <CardHeader><CardTitle>Határidő naptár</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground">Nincs határidő rögzítve</p></CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
