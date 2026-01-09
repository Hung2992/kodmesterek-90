import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Lock, 
  Eye,
  FileWarning,
  Activity,
  Globe,
  Server
} from 'lucide-react';

// Mock security data
const securityMetrics = {
  threatLevel: 'low',
  blockedAttempts: 247,
  activeAlerts: 3,
  complianceScore: 94,
  lastScan: '2026-01-09 08:15:00'
};

const recentThreats = [
  { id: 1, type: 'Brute Force', source: '192.168.1.xxx', status: 'blocked', time: '2 perc', severity: 'high' },
  { id: 2, type: 'SQL Injection', source: '10.0.0.xxx', status: 'blocked', time: '15 perc', severity: 'critical' },
  { id: 3, type: 'Suspicious Login', source: 'user@example.com', status: 'investigating', time: '1 óra', severity: 'medium' },
  { id: 4, type: 'Rate Limit Exceeded', source: 'API Client #42', status: 'throttled', time: '3 óra', severity: 'low' }
];

const complianceChecks = [
  { name: 'GDPR Art. 22', status: 'compliant', lastCheck: '2026-01-09' },
  { name: 'PCI-DSS', status: 'compliant', lastCheck: '2026-01-08' },
  { name: 'ISO 27001', status: 'in-progress', lastCheck: '2026-01-05' },
  { name: 'SOC2 Type II', status: 'in-progress', lastCheck: '2026-01-03' },
  { name: 'EU AI Act', status: 'compliant', lastCheck: '2026-01-09' }
];

const incidentQueue = [
  { id: 1, title: 'Unusual API activity detected', priority: 'high', assignee: 'Security Team', created: '2026-01-09 06:30' },
  { id: 2, title: 'Certificate expiring in 14 days', priority: 'medium', assignee: 'DevOps', created: '2026-01-08 14:00' },
  { id: 3, title: 'Failed backup job', priority: 'low', assignee: 'Infrastructure', created: '2026-01-07 22:15' }
];

export function SecurityDashboard() {
  return (
    <div className="space-y-6">
      {/* Security Overview Cards */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-4">
        <Card className={securityMetrics.threatLevel === 'low' ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Threat Level</CardTitle>
            <Shield className={`h-4 w-4 ${securityMetrics.threatLevel === 'low' ? 'text-green-600' : 'text-red-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold uppercase ${securityMetrics.threatLevel === 'low' ? 'text-green-600' : 'text-red-600'}`}>
              {securityMetrics.threatLevel}
            </div>
            <p className="text-xs text-muted-foreground">Utolsó scan: {securityMetrics.lastScan}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blocked Attempts</CardTitle>
            <Lock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityMetrics.blockedAttempts}</div>
            <p className="text-xs text-muted-foreground">Elmúlt 24 óra</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityMetrics.activeAlerts}</div>
            <p className="text-xs text-muted-foreground">1 kritikus, 2 közepes</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityMetrics.complianceScore}%</div>
            <Progress value={securityMetrics.complianceScore} className="mt-2 h-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Recent Threats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Recent Threats
            </CardTitle>
            <CardDescription>Real-time threat detection és response</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentThreats.map((threat) => (
                <div key={threat.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-full ${
                      threat.severity === 'critical' ? 'bg-red-100' :
                      threat.severity === 'high' ? 'bg-orange-100' :
                      threat.severity === 'medium' ? 'bg-amber-100' : 'bg-blue-100'
                    }`}>
                      {threat.severity === 'critical' || threat.severity === 'high' ? (
                        <XCircle className={`h-4 w-4 ${threat.severity === 'critical' ? 'text-red-600' : 'text-orange-600'}`} />
                      ) : (
                        <AlertTriangle className={`h-4 w-4 ${threat.severity === 'medium' ? 'text-amber-600' : 'text-blue-600'}`} />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{threat.type}</div>
                      <div className="text-xs text-muted-foreground">{threat.source}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{threat.time}</span>
                    <Badge variant={
                      threat.status === 'blocked' ? 'default' :
                      threat.status === 'investigating' ? 'secondary' : 'outline'
                    }>
                      {threat.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Compliance Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileWarning className="h-5 w-5 text-blue-600" />
              Compliance Status
            </CardTitle>
            <CardDescription>Regulatory compliance monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {complianceChecks.map((check, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-full ${
                      check.status === 'compliant' ? 'bg-green-100' : 'bg-amber-100'
                    }`}>
                      {check.status === 'compliant' ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <Activity className="h-4 w-4 text-amber-600" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{check.name}</div>
                      <div className="text-xs text-muted-foreground">Utolsó ellenőrzés: {check.lastCheck}</div>
                    </div>
                  </div>
                  <Badge variant={check.status === 'compliant' ? 'default' : 'secondary'}>
                    {check.status === 'compliant' ? 'Megfelelő' : 'Folyamatban'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Incident Response Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            Incident Response Queue
          </CardTitle>
          <CardDescription>Aktív incidensek és azok kezelése</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {incidentQueue.map((incident) => (
              <div key={incident.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${
                    incident.priority === 'high' ? 'bg-red-100' :
                    incident.priority === 'medium' ? 'bg-amber-100' : 'bg-blue-100'
                  }`}>
                    <AlertTriangle className={`h-5 w-5 ${
                      incident.priority === 'high' ? 'text-red-600' :
                      incident.priority === 'medium' ? 'text-amber-600' : 'text-blue-600'
                    }`} />
                  </div>
                  <div>
                    <div className="font-medium">{incident.title}</div>
                    <div className="text-sm text-muted-foreground">
                      Assignee: {incident.assignee} • Created: {incident.created}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={
                    incident.priority === 'high' ? 'destructive' :
                    incident.priority === 'medium' ? 'default' : 'secondary'
                  }>
                    {incident.priority}
                  </Badge>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button size="sm">Resolve</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
