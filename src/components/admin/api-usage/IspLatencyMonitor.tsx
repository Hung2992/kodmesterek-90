import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine, LineChart, Line,
} from 'recharts';
import { Globe, Wifi, AlertTriangle, TrendingDown, Zap, Shield, Route, Radio, Activity } from 'lucide-react';

// === DATA MODELS ===

interface IspMetric {
  isp: string;
  asn: string;
  latency: number;
  cacheHitRatio: number;
  requests: number;
  trend: 'up' | 'down' | 'stable';
  country: string;
  routingPath: string;
  edgeNode: string;
}

interface RoutingOption {
  from: string;
  to: string;
  latency: number;
  status: 'active' | 'fallback' | 'congested';
  load: number;
}

// === SIMULATION DATA (Round 2: Smart Routing) ===

const getIspMetrics = (): IspMetric[] => [
  { isp: 'Deutsche Telekom', asn: 'AS3320', latency: 105, cacheHitRatio: 74, requests: 4200, trend: 'down', country: 'DE', routingPath: 'FRA → AMS → User', edgeNode: 'Amsterdam' },
  { isp: 'Vodafone DE', asn: 'AS3209', latency: 72, cacheHitRatio: 84, requests: 2100, trend: 'stable', country: 'DE', routingPath: 'FRA → User', edgeNode: 'Frankfurt' },
  { isp: 'Magyar Telekom', asn: 'AS5483', latency: 88, cacheHitRatio: 78, requests: 3800, trend: 'down', country: 'HU', routingPath: 'FRA → VIE → User', edgeNode: 'Vienna' },
  { isp: 'Digi (RCS&RDS)', asn: 'AS20845', latency: 58, cacheHitRatio: 89, requests: 1900, trend: 'stable', country: 'RO', routingPath: 'FRA → User', edgeNode: 'Frankfurt' },
  { isp: 'A1 Telekom AT', asn: 'AS8447', latency: 65, cacheHitRatio: 86, requests: 1200, trend: 'stable', country: 'AT', routingPath: 'VIE → User', edgeNode: 'Vienna' },
  { isp: 'Orange FR', asn: 'AS5511', latency: 82, cacheHitRatio: 80, requests: 800, trend: 'stable', country: 'FR', routingPath: 'CDG → User', edgeNode: 'Paris' },
];

const getRoutingOptions = (): RoutingOption[] => [
  { from: 'Frankfurt (FRA)', to: 'Deutsche Telekom Users', latency: 142, status: 'congested', load: 92 },
  { from: 'Amsterdam (AMS)', to: 'Deutsche Telekom Users', latency: 105, status: 'active', load: 45 },
  { from: 'Zürich (ZRH)', to: 'Deutsche Telekom Users', latency: 118, status: 'fallback', load: 38 },
  { from: 'Vienna (VIE)', to: 'Magyar Telekom Users', latency: 88, status: 'active', load: 52 },
  { from: 'Paris (CDG)', to: 'Orange FR Users', latency: 82, status: 'active', load: 35 },
];

const routingTimelineData = [
  { time: '00:00', direct: 310, smartRoute: 145, target: 120 },
  { time: '04:00', direct: 280, smartRoute: 130, target: 120 },
  { time: '08:00', direct: 340, smartRoute: 125, target: 120 },
  { time: '12:00', direct: 195, smartRoute: 115, target: 120 },
  { time: '14:00', direct: 160, smartRoute: 108, target: 120 },
  { time: '16:00', direct: 148, smartRoute: 105, target: 120 },
  { time: '18:00', direct: 155, smartRoute: 110, target: 120 },
  { time: '20:00', direct: 165, smartRoute: 108, target: 120 },
  { time: '22:00', direct: 140, smartRoute: 102, target: 120 },
];

const roundHistory = [
  { round: '1. kör (B+A)', latency: 142, cacheHit: 71, score: 15 },
  { round: '2. kör (C)', latency: 105, cacheHit: 74, score: 25 },
  { round: '3. kör (D)', latency: 100, cacheHit: 75, score: 30 },
  { round: '4. kör (Auto)', latency: 92, cacheHit: 80, score: 40 },
];

const countryFlag = (c: string) => {
  const flags: Record<string, string> = { DE: '🇩🇪', HU: '🇭🇺', RO: '🇷🇴', AT: '🇦🇹', FR: '🇫🇷' };
  return flags[c] || '🌍';
};

// === COMPONENT ===

export const IspLatencyMonitor = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const metrics = getIspMetrics();
  const routes = getRoutingOptions();

  return (
    <div className="space-y-4">
      {/* Score Banner — Round 4 */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Shield className="h-6 w-6 text-primary" />
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-foreground">🎮 Szimuláció: 4. kör — Auto Network Optimization</h3>
              <p className="text-xs text-muted-foreground">B + A + C + D — Teljes stack optimalizáció</p>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">1–2. kör: +25</Badge>
              <Badge variant="default" className="text-[10px]">3–4. kör: +15</Badge>
              <Badge variant="secondary" className="text-[10px] font-bold">Összesen: 40/40 🏆</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview" className="gap-1.5 text-xs">
            <Activity className="h-3.5 w-3.5" /> Áttekintés
          </TabsTrigger>
          <TabsTrigger value="routing" className="gap-1.5 text-xs">
            <Route className="h-3.5 w-3.5" /> Smart Routing
          </TabsTrigger>
          <TabsTrigger value="asn" className="gap-1.5 text-xs">
            <Radio className="h-3.5 w-3.5" /> ASN / Hálózatok
          </TabsTrigger>
        </TabsList>

        {/* === OVERVIEW TAB === */}
        <TabsContent value="overview" className="space-y-4">
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card>
              <CardContent className="p-4 text-center">
                <TrendingDown className="h-5 w-5 text-primary mx-auto" />
                <div className="text-2xl font-bold text-foreground mt-1">67%</div>
                <p className="text-xs text-muted-foreground">Teljes latency ↓</p>
                <p className="text-[10px] text-muted-foreground">320ms → 105ms</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Zap className="h-5 w-5 text-primary mx-auto" />
                <div className="text-2xl font-bold text-foreground mt-1">74%</div>
                <p className="text-xs text-muted-foreground">Cache hit ratio</p>
                <p className="text-[10px] text-muted-foreground">48% → 74%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Globe className="h-5 w-5 text-primary mx-auto" />
                <div className="text-2xl font-bold text-foreground mt-1">55%</div>
                <p className="text-xs text-muted-foreground">Backend terhelés ↓</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Wifi className="h-5 w-5 text-primary mx-auto" />
                <div className="text-2xl font-bold text-foreground mt-1">3.1 GB</div>
                <p className="text-xs text-muted-foreground">Bandwidth megtakarítva</p>
              </CardContent>
            </Card>
          </div>

          {/* Round Progress Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Fejlődés körönként</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={roundHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="round" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                  <Bar yAxisId="left" dataKey="latency" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Latency (ms)" />
                  <Bar yAxisId="right" dataKey="score" fill="hsl(var(--accent-foreground))" radius={[4, 4, 0, 0]} name="Pontszám" opacity={0.6} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Routing Timeline */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Direct vs Smart Routing — Telekom latency (ms)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={routingTimelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                  <Legend />
                  <ReferenceLine y={120} stroke="hsl(var(--destructive))" strokeDasharray="5 5" label={{ value: 'Target', fontSize: 10, fill: 'hsl(var(--destructive))' }} />
                  <Line type="monotone" dataKey="direct" stroke="hsl(var(--muted-foreground))" strokeWidth={2} strokeDasharray="5 5" name="Direct (FRA→Telekom)" dot={false} />
                  <Line type="monotone" dataKey="smartRoute" stroke="hsl(var(--primary))" strokeWidth={2.5} name="Smart Route (AMS→Telekom)" dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* === SMART ROUTING TAB === */}
        <TabsContent value="routing" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">🗺️ Edge Node Routing — Élő útvonalak</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {routes.map((r, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Route className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                        <span className="text-sm font-medium text-foreground truncate">{r.from}</span>
                        <span className="text-muted-foreground text-xs">→</span>
                        <span className="text-sm text-foreground truncate">{r.to}</span>
                      </div>
                      <Progress value={r.load} className="h-1.5" />
                      <p className="text-[10px] text-muted-foreground mt-1">Load: {r.load}%</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`font-mono text-sm font-bold ${r.latency > 130 ? 'text-destructive' : r.latency > 100 ? 'text-yellow-500' : 'text-primary'}`}>
                        {r.latency}ms
                      </span>
                    </div>
                    <Badge
                      variant={r.status === 'active' ? 'default' : r.status === 'congested' ? 'destructive' : 'secondary'}
                      className="text-[10px]"
                    >
                      {r.status === 'active' ? '✅ Aktív' : r.status === 'congested' ? '🔴 Torlódás' : '🔄 Fallback'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Routing Decision Logic */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">⚙️ Routing döntési logika</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium text-foreground mb-1">1. Elsődleges</p>
                  <p className="text-xs text-muted-foreground">Legközelebbi edge node (Frankfurt). Ha latency &lt; 120ms → használ.</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium text-foreground mb-1">2. Fallback</p>
                  <p className="text-xs text-muted-foreground">Ha FRA &gt; 120ms → Amsterdam vagy Zürich. Alacsonyabb load-ú nyer.</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium text-foreground mb-1">3. Riasztás</p>
                  <p className="text-xs text-muted-foreground">Ha minden útvonal &gt; 200ms → alert a dashboardon + automatikus log.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* === ASN / NETWORK TAB === */}
        <TabsContent value="asn" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">📡 ISP / ASN hálózati bontás</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {metrics.map((m) => (
                  <div key={m.asn} className="flex items-center gap-3 text-sm p-3 rounded-lg bg-muted/20 border border-border">
                    <span className="text-lg">{countryFlag(m.country)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground">{m.isp}</span>
                        <Badge variant="outline" className="text-[10px] font-mono">{m.asn}</Badge>
                        {m.latency > 100 && <AlertTriangle className="h-3 w-3 text-yellow-500 flex-shrink-0" />}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={m.cacheHitRatio} className="h-1.5 flex-1" />
                        <span className="text-[10px] text-muted-foreground w-12 text-right">{m.cacheHitRatio}%</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        <Route className="h-3 w-3 inline mr-1" />
                        {m.routingPath} · Edge: {m.edgeNode}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`font-mono text-sm font-bold ${m.latency > 100 ? 'text-yellow-500' : 'text-primary'}`}>
                        {m.latency}ms
                      </span>
                      <p className="text-[10px] text-muted-foreground">{m.requests.toLocaleString()} req</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Network Intelligence Card */}
          <Card className="border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">🧠 Network Intelligence — Automatikus észlelések</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-start gap-2 p-2 rounded bg-yellow-500/10 border border-yellow-500/20">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-foreground">AS3320 (Deutsche Telekom) — Peering torlódás észlelve</p>
                    <p className="text-[10px] text-muted-foreground">Frankfurt IX load 92%. Smart routing → Amsterdam (45% load). Latency javult: 142ms → 105ms.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-2 rounded bg-primary/5 border border-primary/20">
                  <Zap className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-foreground">AS5483 (Magyar Telekom) — Vienna edge optimális</p>
                    <p className="text-[10px] text-muted-foreground">FRA → VIE route aktív. Latency 88ms, cache hit 78%.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-2 rounded bg-primary/5 border border-primary/20">
                  <Shield className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-foreground">Nincs DDoS vagy anomália észlelve</p>
                    <p className="text-[10px] text-muted-foreground">Forgalmi minta normális. Esti csúcs várható 18:00–21:00 között.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Next round teaser */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">🎯 3. kör: Monitoring Alert (D lépés)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-3 rounded-lg bg-muted/50 border border-border text-sm">
            <p className="text-foreground font-medium mb-1">Automatikus anomaly detection + riasztás</p>
            <p className="text-xs text-muted-foreground">
              Ha bármely ISP latency &gt; 200ms vagy cache hit &lt; 50% → automatikus alert.
              Dashboard real-time notification + log. Várható: +5 pont → 30/30 🏆
            </p>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-right">
        🎮 Szimuláció · Pontszám: 25/30 · 2. kör befejezve
      </p>
    </div>
  );
};
