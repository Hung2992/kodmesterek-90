import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Shield, Globe, Eye, Zap, HardDrive, AlertTriangle } from 'lucide-react';

interface CloudflareData {
  httpRequests: Array<{
    dimensions: { date: string };
    sum: { requests: number; bytes: number; threats: number; pageViews: number; cachedRequests: number };
    uniq: { uniques: number };
  }>;
  firewallEvents: Array<{
    dimensions: { action: string };
    count: number;
  }>;
  summary: {
    totalRequests: number;
    totalThreats: number;
    totalBandwidthBytes: number;
    totalPageViews: number;
    totalUniqueVisitors: number;
    cacheHitRatio: number;
  };
  fetchedAt: string;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--destructive))'];

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export const CloudflareAnalyticsPanel = () => {
  const { data, isLoading, error } = useQuery<CloudflareData>({
    queryKey: ['cloudflare-analytics'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const res = await fetch(
        `https://${projectId}.supabase.co/functions/v1/cloudflare-analytics?days=7`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to fetch');
      }
      return res.json();
    },
    refetchInterval: 5 * 60 * 1000, // 5 min
    staleTime: 4 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array(6).fill(0).map((_, i) => (
          <Card key={i}><CardContent className="p-6"><Skeleton className="h-20" /></CardContent></Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/50">
        <CardContent className="p-6 text-center">
          <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
          <p className="text-destructive font-medium">Cloudflare analytics nem elérhető</p>
          <p className="text-muted-foreground text-sm mt-1">{(error as Error).message}</p>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const chartData = data.httpRequests.map(d => ({
    date: new Date(d.dimensions.date).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' }),
    requests: d.sum.requests,
    threats: d.sum.threats,
    cached: d.sum.cachedRequests,
    visitors: d.uniq.uniques,
    pageViews: d.sum.pageViews,
  }));

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <SummaryCard icon={Globe} label="Összes kérés" value={formatNumber(data.summary.totalRequests)} />
        <SummaryCard icon={Eye} label="Egyedi látogatók" value={formatNumber(data.summary.totalUniqueVisitors)} />
        <SummaryCard icon={Zap} label="Oldalmegtekintések" value={formatNumber(data.summary.totalPageViews)} />
        <SummaryCard icon={HardDrive} label="Sávszélesség" value={formatBytes(data.summary.totalBandwidthBytes)} />
        <SummaryCard icon={Shield} label="Cache arány" value={`${data.summary.cacheHitRatio}%`} variant="success" />
        <SummaryCard icon={AlertTriangle} label="Fenyegetések" value={formatNumber(data.summary.totalThreats)} variant="destructive" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Kérések (7 nap)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                <Bar dataKey="requests" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Kérések" />
                <Bar dataKey="cached" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} name="Cache-elt" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Látogatók & Fenyegetések</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                <Line type="monotone" dataKey="visitors" stroke="hsl(var(--primary))" strokeWidth={2} name="Látogatók" />
                <Line type="monotone" dataKey="threats" stroke="hsl(var(--destructive))" strokeWidth={2} name="Fenyegetések" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Firewall events */}
      {data.firewallEvents.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">WAF Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {data.firewallEvents.map((evt, i) => (
                <Badge key={i} variant={evt.dimensions.action === 'block' ? 'destructive' : 'secondary'} className="text-xs">
                  {evt.dimensions.action}: {formatNumber(evt.count)}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground text-right">
        Utolsó frissítés: {data.fetchedAt ? new Date(data.fetchedAt).toLocaleString('hu-HU') : 'N/A'}
      </p>
    </div>
  );
};

const SummaryCard = ({ icon: Icon, label, value, variant }: {
  icon: React.ElementType; label: string; value: string; variant?: 'success' | 'destructive';
}) => (
  <Card>
    <CardContent className="p-4 flex flex-col items-center text-center gap-1">
      <Icon className={`h-5 w-5 ${variant === 'destructive' ? 'text-destructive' : variant === 'success' ? 'text-green-500' : 'text-primary'}`} />
      <span className="text-lg font-bold text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </CardContent>
  </Card>
);
