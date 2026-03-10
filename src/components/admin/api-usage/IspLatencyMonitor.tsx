import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts';
import { Globe, Wifi, AlertTriangle, TrendingDown, Zap, Shield } from 'lucide-react';

interface IspMetric {
  isp: string;
  latency: number;
  cacheHitRatio: number;
  requests: number;
  trend: 'up' | 'down' | 'stable';
  country: string;
}

// Simulated ISP latency data - in production this would come from Cloudflare Analytics
const getIspMetrics = (): IspMetric[] => [
  { isp: 'Deutsche Telekom', latency: 142, cacheHitRatio: 71, requests: 4200, trend: 'down', country: 'DE' },
  { isp: 'Vodafone DE', latency: 78, cacheHitRatio: 82, requests: 2100, trend: 'stable', country: 'DE' },
  { isp: 'Telekom HU', latency: 95, cacheHitRatio: 76, requests: 3800, trend: 'down', country: 'HU' },
  { isp: 'Digi (RCS&RDS)', latency: 62, cacheHitRatio: 88, requests: 1900, trend: 'stable', country: 'RO' },
  { isp: 'A1 Telekom AT', latency: 71, cacheHitRatio: 84, requests: 1200, trend: 'stable', country: 'AT' },
  { isp: 'Orange FR', latency: 88, cacheHitRatio: 79, requests: 800, trend: 'up', country: 'FR' },
];

const getOptimizationResults = () => ({
  beforeLatency: 320,
  afterLatency: 142,
  beforeCacheHit: 48,
  afterCacheHit: 71,
  backendLoadReduction: 52,
  bandwidthSaved: '2.4 GB',
});

const latencyChartData = [
  { time: '00:00', telekom: 310, euAvg: 82 },
  { time: '04:00', telekom: 280, euAvg: 75 },
  { time: '08:00', telekom: 340, euAvg: 90 },
  { time: '12:00', telekom: 195, euAvg: 88 },
  { time: '14:00', telekom: 160, euAvg: 85 },
  { time: '16:00', telekom: 148, euAvg: 83 },
  { time: '18:00', telekom: 142, euAvg: 86 },
  { time: '20:00', telekom: 138, euAvg: 84 },
  { time: '22:00', telekom: 135, euAvg: 80 },
];

export const IspLatencyMonitor = () => {
  const metrics = getIspMetrics();
  const optimization = getOptimizationResults();
  const latencyReduction = Math.round(((optimization.beforeLatency - optimization.afterLatency) / optimization.beforeLatency) * 100);
  const cacheImprovement = optimization.afterCacheHit - optimization.beforeCacheHit;

  return (
    <div className="space-y-4">
      {/* Simulation Score Banner */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Shield className="h-6 w-6 text-primary" />
            <div className="flex-1">
              <h3 className="text-sm font-bold text-foreground">🎮 Szimuláció: 1. kör eredmények (B + A stratégia)</h3>
              <p className="text-xs text-muted-foreground">Edge Workers cache + Agresszív statikus cache aktiválva</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="default" className="bg-green-600 text-white">+10 pont (latency ↓)</Badge>
              <Badge variant="default" className="bg-blue-600 text-white">+5 pont (cache ↑)</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Before/After KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingDown className="h-5 w-5 text-green-500 mx-auto" />
            <div className="text-2xl font-bold text-foreground mt-1">{latencyReduction}%</div>
            <p className="text-xs text-muted-foreground">Latency csökkenés</p>
            <p className="text-[10px] text-muted-foreground">{optimization.beforeLatency}ms → {optimization.afterLatency}ms</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Zap className="h-5 w-5 text-primary mx-auto" />
            <div className="text-2xl font-bold text-foreground mt-1">+{cacheImprovement}%</div>
            <p className="text-xs text-muted-foreground">Cache hit javulás</p>
            <p className="text-[10px] text-muted-foreground">{optimization.beforeCacheHit}% → {optimization.afterCacheHit}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Globe className="h-5 w-5 text-primary mx-auto" />
            <div className="text-2xl font-bold text-foreground mt-1">{optimization.backendLoadReduction}%</div>
            <p className="text-xs text-muted-foreground">Backend terhelés ↓</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Wifi className="h-5 w-5 text-primary mx-auto" />
            <div className="text-2xl font-bold text-foreground mt-1">{optimization.bandwidthSaved}</div>
            <p className="text-xs text-muted-foreground">Bandwidth megtakarítva</p>
          </CardContent>
        </Card>
      </div>

      {/* Latency Over Time Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Telekom vs EU átlag latency (ms) — Edge cache bekapcsolás után</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={latencyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 8,
                  color: 'hsl(var(--foreground))',
                }}
                formatter={(value: number, name: string) => [
                  `${value} ms`,
                  name === 'telekom' ? 'Deutsche Telekom' : 'EU átlag',
                ]}
              />
              <Legend formatter={(value) => value === 'telekom' ? 'Deutsche Telekom' : 'EU átlag'} />
              <ReferenceLine y={160} stroke="hsl(var(--destructive))" strokeDasharray="5 5" label={{ value: 'Target: 160ms', fontSize: 10, fill: 'hsl(var(--destructive))' }} />
              <Bar dataKey="telekom" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="euAvg" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} opacity={0.5} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* ISP Breakdown Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">ISP / Hálózat részletes bontás</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {metrics.map((m) => (
              <div key={m.isp} className="flex items-center gap-3 text-sm">
                <span className="text-base">{m.country === 'DE' ? '🇩🇪' : m.country === 'HU' ? '🇭🇺' : m.country === 'RO' ? '🇷🇴' : m.country === 'AT' ? '🇦🇹' : '🇫🇷'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground truncate">{m.isp}</span>
                    {m.latency > 150 && <AlertTriangle className="h-3 w-3 text-destructive flex-shrink-0" />}
                  </div>
                  <Progress value={m.cacheHitRatio} className="h-1.5 mt-1" />
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`font-mono text-xs ${m.latency > 150 ? 'text-destructive' : m.latency > 100 ? 'text-yellow-500' : 'text-green-500'}`}>
                    {m.latency}ms
                  </span>
                  <p className="text-[10px] text-muted-foreground">{m.cacheHitRatio}% cache</p>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {m.requests.toLocaleString()} req
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Strategy summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">🎯 Következő kör: javasolt lépések</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="font-medium text-foreground mb-1">C – Smart Routing</p>
              <p className="text-xs text-muted-foreground">Alternatív EU edge node-ok használata a Telekom torlódás elkerülésére. Frankfurt → Amsterdam/Zürich fallback.</p>
              <Badge variant="secondary" className="mt-2 text-[10px]">+5-10 pont várható</Badge>
            </div>
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="font-medium text-foreground mb-1">D – Monitoring Alert</p>
              <p className="text-xs text-muted-foreground">Automatikus riasztás ha Telekom latency &gt; 200ms. Dashboard anomaly detection.</p>
              <Badge variant="secondary" className="mt-2 text-[10px]">+5 pont várható</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-right">
        🎮 Szimuláció adatok · Pontszám: 15/20 · 1. kör befejezve
      </p>
    </div>
  );
};
