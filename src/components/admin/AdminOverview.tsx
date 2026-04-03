
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, FileText, Bell, Inbox } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, Legend, Tooltip } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const chartConfig = {
  revenue: {
    bevétel: { label: "Bevétel", theme: { light: "#3b82f6", dark: "#60a5fa" } },
    kiadás: { label: "Kiadás", theme: { light: "#ef4444", dark: "#f87171" } }
  },
  contract: {
    aktív: { label: "Aktív szerződések", theme: { light: "#22c55e", dark: "#4ade80" } },
    lejáró: { label: "Lejáró szerződések", theme: { light: "#f97316", dark: "#fb923c" } }
  }
};

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
      <Inbox className="h-10 w-10 mb-2 opacity-40" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

export function AdminOverview() {
  const { data: profileCount } = useQuery({
    queryKey: ['admin-profile-count'],
    queryFn: async () => {
      const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      return count ?? 0;
    },
  });

  const { data: txSummary } = useQuery({
    queryKey: ['admin-tx-summary'],
    queryFn: async () => {
      const { data } = await supabase.from('financial_transactions').select('type, amount, status, created_at');
      const rows = data ?? [];
      const completed = rows.filter(r => r.status === 'completed');
      const income = completed.filter(r => r.type === 'income').reduce((s, r) => s + Number(r.amount), 0);
      const expense = completed.filter(r => r.type === 'expense').reduce((s, r) => s + Number(r.amount), 0);

      // Group by month for chart
      const monthMap = new Map<string, { bevétel: number; kiadás: number }>();
      completed.forEach(r => {
        const d = new Date(r.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const entry = monthMap.get(key) ?? { bevétel: 0, kiadás: 0 };
        if (r.type === 'income') entry.bevétel += Number(r.amount);
        if (r.type === 'expense') entry.kiadás += Number(r.amount);
        monthMap.set(key, entry);
      });
      const revenueData = Array.from(monthMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, vals]) => ({ name, ...vals }));

      return { income, expense, revenueData };
    },
  });

  const { data: contractStats } = useQuery({
    queryKey: ['admin-contract-stats'],
    queryFn: async () => {
      const { data } = await supabase.from('contracts').select('status, effective_date, expiry_date');
      const rows = data ?? [];
      const active = rows.filter(r => r.status === 'active').length;
      const expiring = rows.filter(r => {
        if (!r.expiry_date) return false;
        const exp = new Date(r.expiry_date);
        const now = new Date();
        const diff = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        return diff >= 0 && diff <= 90;
      }).length;

      // Group by month for chart
      const monthMap = new Map<string, { aktív: number; lejáró: number }>();
      rows.forEach(r => {
        const d = new Date(r.effective_date ?? r.expiry_date ?? new Date());
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const entry = monthMap.get(key) ?? { aktív: 0, lejáró: 0 };
        if (r.status === 'active') entry.aktív += 1;
        else entry.lejáró += 1;
        monthMap.set(key, entry);
      });
      const contractData = Array.from(monthMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, vals]) => ({ name, ...vals }));

      return { active, expiring, total: rows.length, contractData };
    },
  });

  const { data: notifCount } = useQuery({
    queryKey: ['admin-notif-count'],
    queryFn: async () => {
      const { count, error } = await (supabase as any)
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('is_read', false);
      if (error) return 0;
      return (count as number) ?? 0;
    },
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Felhasználók</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profileCount ?? 0}</div>
            <p className="text-xs text-muted-foreground">Regisztrált felhasználók</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bevétel</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(txSummary?.income ?? 0).toLocaleString('hu-HU')} Ft
            </div>
            <p className="text-xs text-muted-foreground">Összes bevétel</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Szerződések</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contractStats?.total ?? 0}</div>
            <p className="text-xs text-muted-foreground">
              {contractStats?.expiring ?? 0} lejáró szerződés
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Értesítések</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notifCount ?? 0}</div>
            <p className="text-xs text-muted-foreground">Olvasatlan értesítés</p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pénzügyi áttekintés</CardTitle>
            <CardDescription>Havi bevételek és kiadások</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            {(txSummary?.revenueData?.length ?? 0) === 0 ? (
              <EmptyState message="Nincs pénzügyi adat" />
            ) : (
              <ChartContainer config={chartConfig.revenue}>
                <BarChart data={txSummary!.revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey="bevétel" fill="var(--color-bevétel)" />
                  <Bar dataKey="kiadás" fill="var(--color-kiadás)" />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Szerződések elemzése</CardTitle>
            <CardDescription>Aktív és lejáró szerződések száma</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            {(contractStats?.contractData?.length ?? 0) === 0 ? (
              <EmptyState message="Nincs szerződés adat" />
            ) : (
              <ChartContainer config={chartConfig.contract}>
                <LineChart data={contractStats!.contractData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Line type="monotone" dataKey="aktív" stroke="var(--color-aktív)" />
                  <Line type="monotone" dataKey="lejáró" stroke="var(--color-lejáró)" />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
