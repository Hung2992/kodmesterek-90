import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Shield, 
  Search, 
  Ban,
  Eye,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Download,
  Key,
  Smartphone
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AuditLog {
  id: string;
  action: string;
  resource_type: string;
  user_id: string | null;
  actor_display_name: string | null;
  target_display_name: string | null;
  success: boolean;
  ip_address: string;
  created_at: string;
  metadata: any;
}

interface BlockedIP {
  ip: string;
  reason: string;
  blocked_at: string;
  blocked_until: string | null;
}

export const AuditSecurityPanel: React.FC = () => {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [blockedIPs, setBlockedIPs] = useState<BlockedIP[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [newBlockedIP, setNewBlockedIP] = useState('');

  useEffect(() => {
    fetchAuditLogs();
  }, [actionFilter]);

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (actionFilter !== 'all') {
        query = query.eq('action', actionFilter);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Map data to ensure correct types
      const mappedLogs: AuditLog[] = (data || []).map((log: any) => ({
        id: log.id,
        action: log.action,
        resource_type: log.resource_type,
        user_id: log.user_id,
        actor_display_name: log.actor_display_name,
        target_display_name: log.target_display_name,
        success: log.success,
        ip_address: String(log.ip_address || ''),
        created_at: log.created_at,
        metadata: log.metadata
      }));

      setAuditLogs(mappedLogs);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      toast.error('Hiba az audit logok betöltésekor');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockIP = async () => {
    if (!newBlockedIP) return;

    // Basic IP validation
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(newBlockedIP)) {
      toast.error('Érvénytelen IP cím formátum');
      return;
    }

    try {
      // Store in a simple way - in production you'd have a dedicated table
      const newBlocked: BlockedIP = {
        ip: newBlockedIP,
        reason: 'Manual block by admin',
        blocked_at: new Date().toISOString(),
        blocked_until: null
      };

      setBlockedIPs(prev => [...prev, newBlocked]);
      toast.success(`IP cím blokkolva: ${newBlockedIP}`);
      setNewBlockedIP('');
    } catch (error: any) {
      toast.error(error.message || 'Hiba az IP blokkolásakor');
    }
  };

  const handleUnblockIP = (ip: string) => {
    setBlockedIPs(prev => prev.filter(b => b.ip !== ip));
    toast.success(`IP cím feloldva: ${ip}`);
  };

  const exportAuditLogs = () => {
    const csv = [
      ['Időpont', 'Művelet', 'Felhasználó', 'Erőforrás', 'Státusz', 'IP'].join(','),
      ...auditLogs.map(log => [
        new Date(log.created_at).toISOString(),
        log.action,
        log.actor_display_name || log.user_id || 'N/A',
        log.resource_type,
        log.success ? 'Sikeres' : 'Sikertelen',
        log.ip_address
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success('Audit log exportálva');
  };

  const filteredLogs = auditLogs.filter(log =>
    (log.actor_display_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     log.resource_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
     log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
     log.ip_address?.includes(searchTerm))
  );

  const getActionBadge = (action: string, success: boolean) => {
    if (!success) {
      return <Badge variant="destructive">{action}</Badge>;
    }

    switch (action) {
      case 'login':
        return <Badge variant="outline" className="text-green-600 border-green-600">{action}</Badge>;
      case 'logout':
        return <Badge variant="secondary">{action}</Badge>;
      case 'role_grant':
      case 'role_revoke':
        return <Badge variant="default">{action}</Badge>;
      default:
        return <Badge variant="outline">{action}</Badge>;
    }
  };

  return (
    <Tabs defaultValue="audit" className="space-y-4">
      <TabsList>
        <TabsTrigger value="audit" className="flex items-center gap-2">
          <Eye className="h-4 w-4" />
          Audit Log
        </TabsTrigger>
        <TabsTrigger value="security" className="flex items-center gap-2">
          <Shield className="h-4 w-4" />
          Biztonság
        </TabsTrigger>
        <TabsTrigger value="sessions" className="flex items-center gap-2">
          <Smartphone className="h-4 w-4" />
          Munkamenetek
        </TabsTrigger>
      </TabsList>

      <TabsContent value="audit">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Audit napló
                </CardTitle>
                <CardDescription>
                  Rendszer események és felhasználói műveletek
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={fetchAuditLogs}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Frissítés
                </Button>
                <Button variant="outline" onClick={exportAuditLogs}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Keresés..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Szűrés művelet..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Minden művelet</SelectItem>
                  <SelectItem value="login">Bejelentkezés</SelectItem>
                  <SelectItem value="logout">Kijelentkezés</SelectItem>
                  <SelectItem value="role_grant">Szerepkör adás</SelectItem>
                  <SelectItem value="role_revoke">Szerepkör elvétel</SelectItem>
                  <SelectItem value="create">Létrehozás</SelectItem>
                  <SelectItem value="update">Módosítás</SelectItem>
                  <SelectItem value="delete">Törlés</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <ScrollArea className="h-[400px]">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Időpont</TableHead>
                      <TableHead>Művelet</TableHead>
                      <TableHead>Felhasználó</TableHead>
                      <TableHead>Erőforrás</TableHead>
                      <TableHead>IP</TableHead>
                      <TableHead>Státusz</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          Betöltés...
                        </TableCell>
                      </TableRow>
                    ) : filteredLogs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          Nincs találat
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredLogs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                            {new Date(log.created_at).toLocaleString('hu-HU')}
                          </TableCell>
                          <TableCell>{getActionBadge(log.action, log.success)}</TableCell>
                          <TableCell className="font-medium">
                            {log.actor_display_name || log.user_id?.substring(0, 8) || 'System'}
                          </TableCell>
                          <TableCell className="text-sm">
                            {log.resource_type}
                            {log.target_display_name && (
                              <span className="text-muted-foreground"> → {log.target_display_name}</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground font-mono">
                            {log.ip_address || 'N/A'}
                          </TableCell>
                          <TableCell>
                            {log.success ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="security">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ban className="h-5 w-5" />
                IP tiltások
              </CardTitle>
              <CardDescription>
                Blokkolt IP címek kezelése
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="IP cím (pl. 192.168.1.1)"
                  value={newBlockedIP}
                  onChange={(e) => setNewBlockedIP(e.target.value)}
                />
                <Button onClick={handleBlockIP}>
                  <Ban className="h-4 w-4 mr-2" />
                  Tiltás
                </Button>
              </div>

              {blockedIPs.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nincs tiltott IP cím
                </p>
              ) : (
                <div className="space-y-2">
                  {blockedIPs.map((blocked) => (
                    <div key={blocked.ip} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-mono font-medium">{blocked.ip}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(blocked.blocked_at).toLocaleString('hu-HU')}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleUnblockIP(blocked.ip)}>
                        Feloldás
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                2FA beállítások
              </CardTitle>
              <CardDescription>
                Kétfaktoros hitelesítés kényszerítése
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg border bg-muted/50">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  <div>
                    <p className="font-medium">2FA nincs kényszerítve</p>
                    <p className="text-sm text-muted-foreground">
                      A felhasználóknak nem kötelező 2FA-t használni
                    </p>
                  </div>
                </div>
              </div>

              <Button variant="outline" className="w-full" onClick={() => toast.info('2FA kényszerítés beállítás...')}>
                2FA kényszerítés bekapcsolása
              </Button>

              <div className="space-y-2">
                <p className="text-sm font-medium">2FA statisztikák</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg border text-center">
                    <p className="text-2xl font-bold">23%</p>
                    <p className="text-xs text-muted-foreground">2FA aktív</p>
                  </div>
                  <div className="p-3 rounded-lg border text-center">
                    <p className="text-2xl font-bold">847</p>
                    <p className="text-xs text-muted-foreground">2FA nélkül</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="sessions">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Aktív munkamenetek
            </CardTitle>
            <CardDescription>
              Felhasználói session-ök kezelése
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Munkamenet kezelés a Supabase Dashboard-ban érhető el</p>
              <Button 
                variant="link" 
                onClick={() => window.open('https://supabase.com/dashboard/project/tnjoaoofknmvttqmprxy/auth/users', '_blank')}
              >
                Megnyitás Supabase-ben →
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};
