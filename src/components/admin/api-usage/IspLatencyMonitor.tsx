import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine, LineChart, Line, AreaChart, Area,
} from 'recharts';
import { Globe, Wifi, AlertTriangle, TrendingDown, Zap, Shield, Route, Radio, Activity, Database } from 'lucide-react';
import { useRumMetrics, useRumTimeline } from '@/hooks/useRumMetrics';

// === SIMULATION FALLBACK DATA ===

const simulationIspMetrics = [
  { isp_name: 'Deutsche Telekom', asn: 'AS3320', avg_latency: 105, cache_hit_ratio: 74, request_count: 4200, ip_country: 'DE' },
  { isp_name: 'Vodafone DE', asn: 'AS3209', avg_latency: 72, cache_hit_ratio: 84, request_count: 2100, ip_country: 'DE' },
  { isp_name: 'Magyar Telekom', asn: 'AS5483', avg_latency: 88, cache_hit_ratio: 78, request_count: 3800, ip_country: 'HU' },
  { isp_name: 'Digi (RCS&RDS)', asn: 'AS20845', avg_latency: 58, cache_hit_ratio: 89, request_count: 1900, ip_country: 'RO' },
  { isp_name: 'A1 Telekom AT', asn: 'AS8447', avg_latency: 65, cache_hit_ratio: 86, request_count: 1200, ip_country: 'AT' },
  { isp_name: 'Orange FR', asn: 'AS5511', avg_latency: 82, cache_hit_ratio: 80, request_count: 800, ip_country: 'FR' },
];

const simulationTimeline = [
  { time: '00:00', avgLatency: 145, cacheHitRatio: 68, requests: 320 },
  { time: '04:00', avgLatency: 130, cacheHitRatio: 72, requests: 180 },
  { time: '08:00', avgLatency: 125, cacheHitRatio: 74, requests: 890 },
  { time: '12:00', avgLatency: 115, cacheHitRatio: 78, requests: 1200 },
  { time: '16:00', avgLatency: 105, cacheHitRatio: 80, requests: 1450 },
  { time: '20:00', avgLatency: 108, cacheHitRatio: 76, requests: 980 },
  { time: '22:00', avgLatency: 102, cacheHitRatio: 82, requests: 620 },
];

const countryFlag = (c: string) => {
  const flags: Record<string, string> = { DE: '🇩🇪', HU: '🇭🇺', RO: '🇷🇴', AT: '🇦🇹', FR: '🇫🇷', US: '🇺🇸', GB: '🇬🇧', NL: '🇳🇱' };
  return flags[c] || '🌍';
};

export const IspLatencyMonitor = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { data: rumData, isLoading: rumLoading } = useRumMetrics(24);
  const { data: timelineData, isLoading: tlLoading } = useRumTimeline(24);

  const hasRealData = rumData && rumData.length > 0;
  const ispMetrics = hasRealData ? rumData : simulationIspMetrics;
  const timeline = (timelineData && timelineData.length > 0) ? timelineData : simulationTimeline;

  const avgLatency = Math.round(ispMetrics.reduce((s, m) => s + m.avg_latency, 0) / ispMetrics.length);
  const avgCacheHit = Math.round(ispMetrics.reduce((s, m) => s + m.cache_hit_ratio, 0) / ispMetrics.length);
  const totalRequests = ispMetrics.reduce((s, m) => s + m.request_count, 0);

  return (
    <div className="space-y-4">
      {/* Data Source Banner */}
      <Card className={`border-${hasRealData ? 'primary' : 'yellow-500'}/30 bg-${hasRealData ? 'primary' : 'yellow-500'}/5`}>
        <CardContent className="p-3">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs font-medium text-foreground">
              {hasRealData ? '🟢 Valós RUM adatok' : '🟡 Szimulációs adatok — Valós RUM adatok gyűjtés alatt'}
            </span>
            {!hasRealData && (
              <Badge variant="outline" className="text-[10px]">A RUM beacon automatikusan gyűjti az adatokat</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview" className="gap-1.5 text-xs">
            <Activity className="h-3.5 w-3.5" /> Áttekintés
          </TabsTrigger>
          <TabsTrigger value="timeline" className="gap-1.5 text-xs">
            <Route className="h-3.5 w-3.5" /> Idővonal
          </TabsTrigger>
          <TabsTrigger value="asn" className="gap-1.5 text-xs">
            <Radio className="h-3.5 w-3.5" /> ISP / ASN
          </TabsTrigger>
        </TabsList>

        {/* OVERVIEW */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card>
              <CardContent className="p-4 text-center">
                <TrendingDown className="h-5 w-5 text-primary mx-auto" />
                <div className="text-2xl font-bold text-foreground mt-1">{avgLatency}ms</div>
                <p className="text-xs text-muted-foreground">Átlag latency</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Zap className="h-5 w-5 text-primary mx-auto" />
                <div className="text-2xl font-bold text-foreground mt-1">{avgCacheHit}%</div>
                <p className="text-xs text-muted-foreground">Cache hit ratio</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Globe className="h-5 w-5 text-primary mx-auto" />
                <div className="text-2xl font-bold text-foreground mt-1">{ispMetrics.length}</div>
                <p className="text-xs text-muted-foreground">ISP-k figyelve</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Wifi className="h-5 w-5 text-primary mx-auto" />
                <div className="text-2xl font-bold text-foreground mt-1">{totalRequests.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Összes kérés</p>
              </CardContent>
            </Card>
          </div>

          {/* ISP Bar Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">ISP latency összehasonlítás</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={ispMetrics} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis type="category" dataKey="isp_name" width={120} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                  <ReferenceLine x={120} stroke="hsl(var(--destructive))" strokeDasharray="5 5" />
                  <Bar dataKey="avg_latency" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Latency (ms)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TIMELINE */}
        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Latency & Cache Hit — 24h idővonal</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                  <Legend />
                  <ReferenceLine yAxisId="left" y={120} stroke="hsl(var(--destructive))" strokeDasharray="5 5" label={{ value: 'Target', fontSize: 10, fill: 'hsl(var(--destructive))' }} />
                  <Area yAxisId="left" type="monotone" dataKey="avgLatency" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} name="Latency (ms)" />
                  <Line yAxisId="right" type="monotone" dataKey="cacheHitRatio" stroke="hsl(var(--accent-foreground))" strokeWidth={2} dot={{ r: 3 }} name="Cache Hit %" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Kérések száma óránként</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                  <Bar dataKey="requests" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Kérések" opacity={0.7} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ASN / ISP */}
        <TabsContent value="asn" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">📡 ISP / ASN hálózati bontás</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {ispMetrics.map((m) => (
                  <div key={m.asn || m.isp_name} className="flex items-center gap-3 text-sm p-3 rounded-lg bg-muted/20 border border-border">
                    <span className="text-lg">{countryFlag(m.ip_country)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground">{m.isp_name}</span>
                        {m.asn && <Badge variant="outline" className="text-[10px] font-mono">{m.asn}</Badge>}
                        {m.avg_latency > 120 && <AlertTriangle className="h-3 w-3 text-yellow-500 flex-shrink-0" />}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={m.cache_hit_ratio} className="h-1.5 flex-1" />
                        <span className="text-[10px] text-muted-foreground w-12 text-right">{m.cache_hit_ratio}%</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`font-mono text-sm font-bold ${m.avg_latency > 120 ? 'text-destructive' : m.avg_latency > 100 ? 'text-yellow-500' : 'text-primary'}`}>
                        {m.avg_latency}ms
                      </span>
                      <p className="text-[10px] text-muted-foreground">{m.request_count.toLocaleString()} req</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Network Intelligence */}
          <Card className="border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">🧠 Network Intelligence — Automatikus észlelések</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {ispMetrics.filter(m => m.avg_latency > 100).map(m => (
                  <div key={m.asn} className="flex items-start gap-2 p-2 rounded bg-yellow-500/10 border border-yellow-500/20">
                    <AlertTriangle className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-foreground">{m.asn} ({m.isp_name}) — Magas latency</p>
                      <p className="text-[10px] text-muted-foreground">Átlag latency: {m.avg_latency}ms. Cache hit: {m.cache_hit_ratio}%. Smart routing ajánlott.</p>
                    </div>
                  </div>
                ))}
                {ispMetrics.filter(m => m.avg_latency <= 100).length > 0 && (
                  <div className="flex items-start gap-2 p-2 rounded bg-primary/5 border border-primary/20">
                    <Shield className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-foreground">
                        {ispMetrics.filter(m => m.avg_latency <= 100).length} ISP optimális tartományban (&lt;100ms)
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <p className="text-xs text-muted-foreground text-right">
        {hasRealData ? '🟢 Valós RUM adatok · Frissítés: 1 percenként' : '🟡 Szimulációs mód · RUM beacon aktív, adatgyűjtés folyamatban'}
      </p>
    </div>
  );
};
