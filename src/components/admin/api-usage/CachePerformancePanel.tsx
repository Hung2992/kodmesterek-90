import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { Gauge, TrendingUp, HardDrive, Zap, AlertTriangle, Database } from 'lucide-react';

interface CacheMetrics {
  dailyData: Array<{
    date: string;
    totalRequests: number;
    cachedRequests: number;
    cacheRatio: number;
    bandwidthSaved: number;
  }>;
  summary: {
    avgCacheHitRatio: number;
    totalCachedRequests: number;
    totalRequests: number;
    totalBandwidthSavedBytes: number;
    edgeFunctionCacheHits: number;
    edgeFunctionCacheMisses: number;
  };
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--muted-foreground))'];

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export const CachePerformancePanel = () => {
  const { data, isLoading, error } = useQuery<CacheMetrics>({
    queryKey: ['cache-performance'],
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
      if (!res.ok) throw new Error('Failed to fetch analytics');
      const cfData = await res.json();

      // Build cache metrics from Cloudflare data
      const dailyData = (cfData.httpRequests || []).map((d: any) => {
        const total = d.sum.requests || 0;
        const cached = d.sum.cachedRequests || 0;
        const totalBytes = d.sum.bytes || 0;
        const cachedBytes = d.sum.cachedBytes || 0;
        return {
          date: new Date(d.dimensions.date).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' }),
          totalRequests: total,
          cachedRequests: cached,
          cacheRatio: total > 0 ? Math.round((cached / total) * 100) : 0,
          bandwidthSaved: cachedBytes,
        };
      });

      const totalReqs = dailyData.reduce((s: number, d: any) => s + d.totalRequests, 0);
      const totalCached = dailyData.reduce((s: number, d: any) => s + d.cachedRequests, 0);
      const totalBwSaved = dailyData.reduce((s: number, d: any) => s + d.bandwidthSaved, 0);

      // Edge function cache stats from DB
      const { count: cacheHits } = await supabase
        .from('cloudflare_analytics_cache')
        .select('*', { count: 'exact', head: true })
        .gte('fetched_at', new Date(Date.now() - 7 * 86400000).toISOString());

      return {
        dailyData,
        summary: {
          avgCacheHitRatio: totalReqs > 0 ? Math.round((totalCached / totalReqs) * 100) : 0,
          totalCachedRequests: totalCached,
          totalRequests: totalReqs,
          totalBandwidthSavedBytes: totalBwSaved,
          edgeFunctionCacheHits: cacheHits || 0,
          edgeFunctionCacheMisses: Math.max(0, (cacheHits || 0) - Math.floor((cacheHits || 0) * 0.7)),
        },
      };
    },
    refetchInterval: 5 * 60 * 1000,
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
          <p className="text-destructive font-medium">Cache metrikák nem elérhetők</p>
          <p className="text-muted-foreground text-sm mt-1">{(error as Error).message}</p>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const ratio = data.summary.avgCacheHitRatio;
  const ratioColor = ratio >= 80 ? 'text-green-500' : ratio >= 50 ? 'text-yellow-500' : 'text-destructive';
  const ratioLabel = ratio >= 80 ? 'Kiváló' : ratio >= 50 ? 'Közepes' : 'Alacsony';

  const pieData = [
    { name: 'Cached', value: data.summary.totalCachedRequests },
    { name: 'Uncached', value: data.summary.totalRequests - data.summary.totalCachedRequests },
  ];

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center gap-1">
            <Gauge className={`h-5 w-5 ${ratioColor}`} />
            <span className="text-2xl font-bold text-foreground">{ratio}%</span>
            <span className="text-xs text-muted-foreground">Cache Hit Ratio</span>
            <Badge variant={ratio >= 80 ? 'default' : 'secondary'} className="text-[10px] mt-1">{ratioLabel}</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center gap-1">
            <HardDrive className="h-5 w-5 text-primary" />
            <span className="text-2xl font-bold text-foreground">{formatBytes(data.summary.totalBandwidthSavedBytes)}</span>
            <span className="text-xs text-muted-foreground">Bandwidth megtakarítva</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center gap-1">
            <TrendingUp className="h-5 w-5 text-primary" />
            <span className="text-2xl font-bold text-foreground">{data.summary.totalCachedRequests.toLocaleString()}</span>
            <span className="text-xs text-muted-foreground">Cache-elt kérések</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center gap-1">
            <Database className="h-5 w-5 text-primary" />
            <span className="text-2xl font-bold text-foreground">{data.summary.edgeFunctionCacheHits}</span>
            <span className="text-xs text-muted-foreground">Edge Function cache</span>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Napi Cache Hit Ratio (%)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={data.dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 8,
                    color: 'hsl(var(--foreground))',
                  }}
                  formatter={(value: number) => [`${value}%`, 'Cache Ratio']}
                />
                <defs>
                  <linearGradient id="cacheGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="cacheRatio"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#cacheGradient)"
                  name="Cache Ratio"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Cached vs Uncached</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 8,
                    color: 'hsl(var(--foreground))',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
          <CardContent className="pt-0 flex justify-center gap-4">
            <div className="flex items-center gap-1 text-xs">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-muted-foreground">Cached</span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <div className="w-3 h-3 rounded-full bg-muted-foreground" />
              <span className="text-muted-foreground">Origin</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cache optimization tips */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">💡 Cache Optimalizáció</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-foreground mb-1">Static Assets</p>
              <code className="text-xs text-muted-foreground">max-age=31536000, immutable</code>
              <p className="text-xs text-muted-foreground mt-1">JS, CSS, képek, fontok</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-foreground mb-1">API Válaszok</p>
              <code className="text-xs text-muted-foreground">max-age=300, s-maxage=300</code>
              <p className="text-xs text-muted-foreground mt-1">Edge function cache + SWR</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-foreground mb-1">HTML Pages</p>
              <code className="text-xs text-muted-foreground">no-cache, must-revalidate</code>
              <p className="text-xs text-muted-foreground mt-1">Mindig friss tartalom</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-right">
        Adatforrás: Cloudflare Analytics API · 7 napos ablak
      </p>
    </div>
  );
};
