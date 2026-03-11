import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, LineChart, Line, ReferenceLine,
} from 'recharts';
import {
  Heart, AlertTriangle, Zap, Shield, TrendingUp, TrendingDown,
  Clock, Bell, CheckCircle, XCircle, Activity, Gauge,
} from 'lucide-react';

// === DATA ===

interface IspHealth {
  isp: string;
  asn: string;
  country: string;
  score: number;
  latency: number;
  packetLoss: number;
  cacheHit: number;
  routingStability: number;
  errorRate: number;
  status: 'excellent' | 'good' | 'moderate' | 'poor';
  trend: 'improving' | 'stable' | 'degrading';
}

interface NetworkAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  detail: string;
  timestamp: string;
  action: string;
  resolved: boolean;
}

interface CongestionPrediction {
  time: string;
  load: number;
  predicted: number;
  threshold: number;
}

const ispHealthData: IspHealth[] = [
  { isp: 'Digi (RCS&RDS)', asn: 'AS20845', country: 'RO', score: 96, latency: 52, packetLoss: 0.02, cacheHit: 91, routingStability: 98, errorRate: 0.1, status: 'excellent', trend: 'stable' },
  { isp: 'Vodafone DE', asn: 'AS3209', country: 'DE', score: 91, latency: 68, packetLoss: 0.05, cacheHit: 86, routingStability: 95, errorRate: 0.2, status: 'excellent', trend: 'stable' },
  { isp: 'A1 Telekom AT', asn: 'AS8447', country: 'AT', score: 88, latency: 62, packetLoss: 0.08, cacheHit: 87, routingStability: 92, errorRate: 0.3, status: 'good', trend: 'improving' },
  { isp: 'Orange FR', asn: 'AS5511', country: 'FR', score: 85, latency: 78, packetLoss: 0.12, cacheHit: 82, routingStability: 90, errorRate: 0.4, status: 'good', trend: 'stable' },
  { isp: 'Magyar Telekom', asn: 'AS5483', country: 'HU', score: 82, latency: 85, packetLoss: 0.15, cacheHit: 79, routingStability: 88, errorRate: 0.5, status: 'moderate', trend: 'improving' },
  { isp: 'Deutsche Telekom', asn: 'AS3320', country: 'DE', score: 68, latency: 92, packetLoss: 0.35, cacheHit: 76, routingStability: 72, errorRate: 0.8, status: 'poor', trend: 'improving' },
];

const alertsData: NetworkAlert[] = [
  { id: '1', severity: 'critical', title: 'AS3320 latency spike', detail: 'Deutsche Telekom: latency 248ms (>200ms küszöb). Auto reroute → AMS.', timestamp: '18:14:22', action: 'Smart routing aktiválva', resolved: true },
  { id: '2', severity: 'warning', title: 'Frankfurt IX túlterhelt', detail: 'Load: 92%. Fallback útvonalak aktívak (AMS, ZRH).', timestamp: '18:12:05', action: 'Fallback routing', resolved: true },
  { id: '3', severity: 'warning', title: 'Cache hit ratio csökkenés', detail: 'AS5483: cache hit 48% → 50% küszöb alatt. TTL növelés ajánlott.', timestamp: '17:45:30', action: 'Cache TTL: 5min → 30min', resolved: true },
  { id: '4', severity: 'info', title: 'Esti csúcsforgalom várható', detail: 'Predikció: 18:00–21:00 Frankfurt IX load >85%.', timestamp: '17:30:00', action: 'Preemptív AMS routing', resolved: false },
];

const congestionPrediction: CongestionPrediction[] = [
  { time: '14:00', load: 45, predicted: 48, threshold: 85 },
  { time: '15:00', load: 52, predicted: 55, threshold: 85 },
  { time: '16:00', load: 61, predicted: 65, threshold: 85 },
  { time: '17:00', load: 72, predicted: 78, threshold: 85 },
  { time: '18:00', load: 85, predicted: 88, threshold: 85 },
  { time: '19:00', load: 0, predicted: 92, threshold: 85 },
  { time: '20:00', load: 0, predicted: 89, threshold: 85 },
  { time: '21:00', load: 0, predicted: 82, threshold: 85 },
  { time: '22:00', load: 0, predicted: 65, threshold: 85 },
];

const dynamicCachePolicy = [
  { traffic: 'Alacsony', ttl: '5 perc', condition: 'load < 40%', color: 'text-primary' },
  { traffic: 'Normál', ttl: '15 perc', condition: '40% ≤ load < 70%', color: 'text-primary' },
  { traffic: 'Csúcsidő', ttl: '30 perc', condition: '70% ≤ load < 85%', color: 'text-yellow-500' },
  { traffic: 'Kritikus', ttl: '60 perc', condition: 'load ≥ 85%', color: 'text-destructive' },
  { traffic: 'Statikus', ttl: '1 év', condition: 'immutable assets', color: 'text-muted-foreground' },
];

const autoMitigationLog = [
  { time: '18:14:22', event: 'routing_failover', isp: 'AS3320', from: 'FRA', to: 'AMS', latencyBefore: 248, latencyAfter: 105 },
  { time: '18:12:05', event: 'cache_ttl_increase', isp: 'AS5483', from: '5min', to: '30min', latencyBefore: 88, latencyAfter: 85 },
  { time: '17:30:00', event: 'preemptive_routing', isp: 'AS3320', from: 'FRA', to: 'AMS', latencyBefore: 142, latencyAfter: 105 },
];

const flags: Record<string, string> = { DE: '🇩🇪', HU: '🇭🇺', RO: '🇷🇴', AT: '🇦🇹', FR: '🇫🇷' };

const statusColor = (s: string) => {
  switch (s) {
    case 'excellent': return 'text-emerald-500';
    case 'good': return 'text-primary';
    case 'moderate': return 'text-yellow-500';
    case 'poor': return 'text-destructive';
    default: return 'text-muted-foreground';
  }
};

const statusIcon = (s: string) => {
  switch (s) {
    case 'excellent': return '🟢';
    case 'good': return '🟢';
    case 'moderate': return '🟡';
    case 'poor': return '🔴';
    default: return '⚪';
  }
};

const severityIcon = (s: string) => {
  switch (s) {
    case 'critical': return <XCircle className="h-4 w-4 text-destructive" />;
    case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    default: return <Bell className="h-4 w-4 text-primary" />;
  }
};

// === COMPONENT ===

export const NetworkHealthPanel = () => {
  const [activeAlerts, setActiveAlerts] = useState(alertsData);
  const radarData = ispHealthData.map(i => ({
    isp: i.isp.split(' ')[0],
    Latency: Math.max(0, 100 - i.latency),
    Cache: i.cacheHit,
    Routing: i.routingStability,
    Reliability: Math.max(0, 100 - i.packetLoss * 100),
  }));

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Heart className="h-6 w-6 text-primary" />
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-foreground">🧠 Network Health Intelligence — 4. kör</h3>
              <p className="text-xs text-muted-foreground">ISP health scoring + auto mitigation + predictive congestion</p>
            </div>
            <Badge variant="default" className="text-[10px] font-bold">Score: 40/40 🏆</Badge>
          </div>
        </CardContent>
      </Card>

      {/* ISP Health Ranking */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Gauge className="h-4 w-4 text-primary" />
            ISP Health Score Ranking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {ispHealthData.map((isp) => (
              <div key={isp.asn} className="p-3 rounded-lg bg-muted/20 border border-border">
                <div className="flex items-center gap-3">
                  <span className="text-lg">{flags[isp.country] || '🌍'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm text-foreground">{isp.isp}</span>
                      <Badge variant="outline" className="text-[10px] font-mono">{isp.asn}</Badge>
                      <span className="text-[10px]">{statusIcon(isp.status)}</span>
                      {isp.trend === 'improving' && <TrendingUp className="h-3 w-3 text-emerald-500" />}
                      {isp.trend === 'degrading' && <TrendingDown className="h-3 w-3 text-destructive" />}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Progress value={isp.score} className="h-2 flex-1" />
                      <span className={`text-sm font-bold font-mono ${statusColor(isp.status)}`}>{isp.score}</span>
                    </div>
                    <div className="flex gap-3 mt-1 text-[10px] text-muted-foreground flex-wrap">
                      <span>Latency: {isp.latency}ms</span>
                      <span>Cache: {isp.cacheHit}%</span>
                      <span>Loss: {isp.packetLoss}%</span>
                      <span>Error: {isp.errorRate}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alerts & Monitoring */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            Network Alerts — Monitoring riasztások
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-start gap-2 p-3 rounded-lg border ${
                  alert.severity === 'critical' ? 'bg-destructive/5 border-destructive/20' :
                  alert.severity === 'warning' ? 'bg-yellow-500/5 border-yellow-500/20' :
                  'bg-primary/5 border-primary/20'
                }`}
              >
                {severityIcon(alert.severity)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-medium text-foreground">{alert.title}</p>
                    <Badge variant={alert.resolved ? 'secondary' : 'destructive'} className="text-[10px]">
                      {alert.resolved ? '✅ Resolved' : '🔴 Active'}
                    </Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{alert.detail}</p>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{alert.timestamp}</span>
                    <span>·</span>
                    <Zap className="h-3 w-3 text-primary" />
                    <span>{alert.action}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Predictive Congestion */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            Predictive Congestion — Frankfurt IX
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={congestionPrediction}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
              <ReferenceLine y={85} stroke="hsl(var(--destructive))" strokeDasharray="5 5" label={{ value: 'Küszöb 85%', fontSize: 10, fill: 'hsl(var(--destructive))' }} />
              <Line type="monotone" dataKey="load" stroke="hsl(var(--primary))" strokeWidth={2} name="Aktuális load" dot={{ r: 3 }} />
              <Line type="monotone" dataKey="predicted" stroke="hsl(var(--muted-foreground))" strokeWidth={2} strokeDasharray="5 5" name="Predikció" dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
          <Alert className="mt-3">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle className="text-xs">⚠ Predikció: 18:00–21:00</AlertTitle>
            <AlertDescription className="text-[10px]">
              Frankfurt IX load várhatóan meghaladja a 85%-ot. Ajánlott útvonal: AMS edge node.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Dynamic Cache Policy */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            Dynamic Cache Policy — Auto TTL
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2">
            {dynamicCachePolicy.map((p) => (
              <div key={p.traffic} className="p-3 rounded-lg bg-muted/30 border border-border text-center">
                <p className={`text-sm font-bold ${p.color}`}>{p.ttl}</p>
                <p className="text-xs font-medium text-foreground mt-1">{p.traffic}</p>
                <p className="text-[10px] text-muted-foreground">{p.condition}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Auto Mitigation Log */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            Auto Mitigation Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 font-mono text-[11px]">
            {autoMitigationLog.map((log, i) => (
              <div key={i} className="p-2 rounded bg-muted/30 border border-border">
                <span className="text-muted-foreground">{log.time}</span>
                {' '}
                <span className="text-primary font-medium">{log.event}</span>
                {' '}
                <span className="text-foreground">isp:{log.isp}</span>
                {' '}
                <span className="text-muted-foreground">{log.from}→{log.to}</span>
                {' '}
                <span className="text-emerald-500">latency: {log.latencyBefore}→{log.latencyAfter}ms</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
