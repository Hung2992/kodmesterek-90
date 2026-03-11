import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import {
  Globe, MapPin, AlertTriangle, Zap, Shield, Radio,
  ArrowRight, CheckCircle, XCircle, Navigation, Server,
} from 'lucide-react';

// === DATA ===

interface EdgeNode {
  name: string;
  code: string;
  load: number;
  latency: number;
  status: 'healthy' | 'congested' | 'degraded';
  connections: number;
  region: string;
}

interface LiveIncident {
  id: string;
  severity: 'critical' | 'warning';
  node: string;
  message: string;
  action: string;
  active: boolean;
}

interface RouteRecommendation {
  user: string;
  isp: string;
  asn: string;
  bestPath: string;
  latency: number;
  alternative: string;
  altLatency: number;
}

const edgeNodes: EdgeNode[] = [
  { name: 'Frankfurt', code: 'FRA', load: 92, latency: 142, status: 'congested', connections: 4200, region: 'EU-West' },
  { name: 'Amsterdam', code: 'AMS', load: 45, latency: 105, status: 'healthy', connections: 3100, region: 'EU-West' },
  { name: 'Vienna', code: 'VIE', load: 52, latency: 88, status: 'healthy', connections: 1800, region: 'EU-Central' },
  { name: 'Paris', code: 'CDG', load: 35, latency: 82, status: 'healthy', connections: 1200, region: 'EU-West' },
  { name: 'Zürich', code: 'ZRH', load: 38, latency: 95, status: 'healthy', connections: 900, region: 'EU-Central' },
  { name: 'Warsaw', code: 'WAW', load: 28, latency: 110, status: 'healthy', connections: 600, region: 'EU-East' },
  { name: 'Milan', code: 'MXP', load: 42, latency: 98, status: 'healthy', connections: 750, region: 'EU-South' },
  { name: 'London', code: 'LHR', load: 55, latency: 78, status: 'healthy', connections: 2800, region: 'EU-West' },
];

const liveIncidents: LiveIncident[] = [
  { id: '1', severity: 'critical', node: 'FRA', message: 'AS3320 peering congestion — Frankfurt IX overloaded (92%)', action: 'Auto reroute → AMS', active: false },
  { id: '2', severity: 'warning', node: 'FRA', message: 'Esti csúcsforgalom: 18:00–21:00 load >85% várható', action: 'Preemptív AMS/ZRH routing', active: true },
];

const routeRecommendations: RouteRecommendation[] = [
  { user: 'Berlin', isp: 'Deutsche Telekom', asn: 'AS3320', bestPath: 'AMS edge → backend', latency: 98, alternative: 'FRA edge', altLatency: 142 },
  { user: 'Budapest', isp: 'Magyar Telekom', asn: 'AS5483', bestPath: 'VIE edge → backend', latency: 85, alternative: 'FRA edge', altLatency: 125 },
  { user: 'Bucharest', isp: 'Digi', asn: 'AS20845', bestPath: 'FRA edge → backend', latency: 52, alternative: 'VIE edge', altLatency: 68 },
  { user: 'Paris', isp: 'Orange', asn: 'AS5511', bestPath: 'CDG edge → backend', latency: 78, alternative: 'AMS edge', altLatency: 95 },
  { user: 'London', isp: 'BT', asn: 'AS2856', bestPath: 'LHR edge → backend', latency: 72, alternative: 'AMS edge', altLatency: 88 },
];

const ispHeatmap = [
  { isp: 'Digi', score: 96, status: '🟢', bar: 96 },
  { isp: 'Vodafone', score: 91, status: '🟢', bar: 91 },
  { isp: 'A1 Telekom', score: 88, status: '🟢', bar: 88 },
  { isp: 'Orange', score: 85, status: '🟡', bar: 85 },
  { isp: 'Magyar T.', score: 82, status: '🟡', bar: 82 },
  { isp: 'Deutsche T.', score: 68, status: '🔴', bar: 68 },
];

const nodeStatusColor = (s: string) => {
  switch (s) {
    case 'healthy': return 'border-emerald-500/30 bg-emerald-500/5';
    case 'congested': return 'border-destructive/30 bg-destructive/5';
    case 'degraded': return 'border-yellow-500/30 bg-yellow-500/5';
    default: return 'border-border bg-muted/20';
  }
};

const nodeStatusBadge = (s: string) => {
  switch (s) {
    case 'healthy': return <Badge variant="secondary" className="text-[10px]">🟢 Healthy</Badge>;
    case 'congested': return <Badge variant="destructive" className="text-[10px]">🔴 Congested</Badge>;
    case 'degraded': return <Badge variant="outline" className="text-[10px]">🟡 Degraded</Badge>;
    default: return <Badge variant="outline" className="text-[10px]">⚪ Unknown</Badge>;
  }
};

// === COMPONENT ===

export const GlobalNetworkMap = () => {
  return (
    <div className="space-y-4">
      {/* Header */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Globe className="h-6 w-6 text-primary" />
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-foreground">🌍 Global Network Map — Internet Performance Platform</h3>
              <p className="text-xs text-muted-foreground">Edge nodes · Live incidents · Route optimizer · ISP heatmap</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edge Node Grid */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Server className="h-4 w-4 text-primary" />
            Edge Node Network — Élő terhelés
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {edgeNodes.map((node) => (
              <div key={node.code} className={`p-3 rounded-lg border ${nodeStatusColor(node.status)}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span className="text-sm font-bold text-foreground">{node.name}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">({node.code})</span>
                  </div>
                  {nodeStatusBadge(node.status)}
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Load</span>
                    <span className={node.load > 80 ? 'text-destructive font-bold' : ''}>{node.load}%</span>
                  </div>
                  <Progress value={node.load} className="h-1.5" />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Latency: <span className="text-foreground font-mono">{node.latency}ms</span></span>
                    <span>{node.connections.toLocaleString()} conn</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">{node.region}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Incident Detection */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-primary" />
            🔴 Live Incident Detection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {liveIncidents.map((inc) => (
              <div
                key={inc.id}
                className={`flex items-start gap-3 p-3 rounded-lg border ${
                  inc.severity === 'critical' ? 'bg-destructive/5 border-destructive/20' : 'bg-yellow-500/5 border-yellow-500/20'
                }`}
              >
                {inc.active ? <XCircle className="h-4 w-4 text-destructive mt-0.5" /> : <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5" />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-[10px] font-mono">{inc.node}</Badge>
                    <Badge variant={inc.active ? 'destructive' : 'secondary'} className="text-[10px]">
                      {inc.active ? '🔴 Active' : '✅ Resolved'}
                    </Badge>
                  </div>
                  <p className="text-xs text-foreground mt-1">{inc.message}</p>
                  <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground">
                    <Zap className="h-3 w-3 text-primary" />
                    <span>{inc.action}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ISP Heatmap */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary" />
            ISP Performance Heatmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ispHeatmap} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis dataKey="isp" type="category" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} width={80} />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
              <Bar dataKey="bar" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Health Score" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Route Optimizer */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Navigation className="h-4 w-4 text-primary" />
            🧠 Internet Route Optimizer — Ajánlott útvonalak
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {routeRecommendations.map((rec) => (
              <div key={rec.user} className="flex items-center gap-3 p-3 rounded-lg bg-muted/20 border border-border">
                <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-foreground">{rec.user}</span>
                    <Badge variant="outline" className="text-[10px] font-mono">{rec.asn}</Badge>
                    <span className="text-[10px] text-muted-foreground">{rec.isp}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px]">
                    <span className="text-primary font-medium">✅ {rec.bestPath}</span>
                    <span className="text-muted-foreground">({rec.latency}ms)</span>
                    <span className="text-muted-foreground mx-1">vs</span>
                    <span className="text-muted-foreground">{rec.alternative}</span>
                    <span className="text-muted-foreground">({rec.altLatency}ms)</span>
                  </div>
                </div>
                <span className="text-sm font-mono font-bold text-primary flex-shrink-0">{rec.latency}ms</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Platform Category */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <div className="text-center space-y-2">
            <p className="text-sm font-bold text-foreground">🏆 Internet Performance Platform</p>
            <p className="text-xs text-muted-foreground">
              Versenytárs kategória: Cloudflare Radar · Datadog Network Monitoring · Cisco ThousandEyes
            </p>
            <div className="flex justify-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-[10px]">Edge Routing</Badge>
              <Badge variant="outline" className="text-[10px]">ISP Intelligence</Badge>
              <Badge variant="outline" className="text-[10px]">Predictive Analytics</Badge>
              <Badge variant="outline" className="text-[10px]">Auto Mitigation</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
