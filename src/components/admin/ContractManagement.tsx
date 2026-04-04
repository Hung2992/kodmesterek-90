import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Eye, Download, Filter, Plus, AlertTriangle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { EmptyState } from '@/components/ui/empty-state';
import { TableSkeleton } from '@/components/ui/dashboard-skeleton';

export function ContractManagement() {
  const { data: contracts, isLoading } = useQuery({
    queryKey: ['contracts-management'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contracts')
        .select('id, contract_number, title, party_b_company, party_b_name, effective_date, expiry_date, status, value, currency')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const activeCount = contracts?.filter(c => c.status === 'active').length ?? 0;
  const expiringCount = contracts?.filter(c => {
    if (!c.expiry_date) return false;
    const d = new Date(c.expiry_date);
    if (isNaN(d.getTime())) return false;
    const diff = (d.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 90;
  }).length ?? 0;
  const totalValue = contracts?.reduce((s, c) => s + Number(c.value ?? 0), 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <Card className="w-full md:w-1/2">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Szerződések áttekintése</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Aktív szerződések</p>
                <p className="text-2xl font-bold">{activeCount}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Lejáró (90 napon belül)</p>
                <p className="text-2xl font-bold text-warning">{expiringCount}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Teljes szerződéses érték</p>
                <p className="text-2xl font-bold">{totalValue.toLocaleString('hu-HU')} Ft</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Összes szerződés</p>
                <p className="text-2xl font-bold">{contracts?.length ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="flex flex-wrap gap-2 justify-end">
          <Button className="flex items-center gap-2" variant="outline">
            <Filter className="h-4 w-4" />
            Szűrés
          </Button>
          <Button className="flex items-center gap-2" variant="outline">
            <Download className="h-4 w-4" />
            Exportálás
          </Button>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Új szerződés
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Szerződések kezelése</CardTitle>
          <CardDescription>Az összes aktív és közelgő szerződés áttekintése</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton rows={5} cols={7} />
          ) : !contracts || contracts.length === 0 ? (
            <EmptyState
              title="Nincs szerződés még"
              description="Hozzon létre új szerződést az adatok megjelenítéséhez"
              actionLabel="+ Új szerződés"
              onAction={() => {}}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Azonosító</TableHead>
                  <TableHead>Cím</TableHead>
                  <TableHead>Cég</TableHead>
                  <TableHead>Kezdet</TableHead>
                  <TableHead>Lejárat</TableHead>
                  <TableHead>Állapot</TableHead>
                  <TableHead className="text-right">Érték</TableHead>
                  <TableHead className="text-right">Műveletek</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contracts.map((contract) => {
                  const isExpiring = contract.expiry_date && 
                    (new Date(contract.expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24) <= 90 &&
                    (new Date(contract.expiry_date).getTime() - Date.now()) >= 0;
                  return (
                    <TableRow key={contract.id}>
                      <TableCell className="font-medium">{contract.contract_number ?? '-'}</TableCell>
                      <TableCell>{contract.title}</TableCell>
                      <TableCell>{contract.party_b_company ?? contract.party_b_name ?? '-'}</TableCell>
                      <TableCell>{contract.effective_date ?? '-'}</TableCell>
                      <TableCell>{contract.expiry_date ?? '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {isExpiring && <AlertTriangle className="h-4 w-4 text-amber-500" />}
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            contract.status === 'active'
                              ? 'bg-primary/10 text-primary'
                              : contract.status === 'expired'
                              ? 'bg-destructive/10 text-destructive'
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            {contract.status === 'active' ? 'Aktív' : 
                             contract.status === 'expired' ? 'Lejárt' : 
                             contract.status ?? 'Ismeretlen'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {contract.value ? `${Number(contract.value).toLocaleString('hu-HU')} ${contract.currency ?? 'Ft'}` : '-'}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm"><FileText className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm"><Download className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
