import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RotateCcw, 
  FileCheck, 
  AlertTriangle,
  Activity,
  Shield,
  Users
} from 'lucide-react';

// Mock data for AI models
const aiModels = [
  { 
    id: 'fraud-v3.2.1',
    name: 'Fraud Detection Model',
    version: '3.2.1',
    status: 'active',
    accuracy: 97.2,
    lastValidated: '2026-01-08',
    approvedBy: 'Dr. Kovács Anna',
    deployedAt: '2026-01-05'
  },
  { 
    id: 'risk-v2.1.0',
    name: 'Risk Scoring Model',
    version: '2.1.0',
    status: 'active',
    accuracy: 94.8,
    lastValidated: '2026-01-07',
    approvedBy: 'Nagy Péter',
    deployedAt: '2026-01-03'
  },
  { 
    id: 'chargeback-v1.5.0',
    name: 'Chargeback Prediction',
    version: '1.5.0',
    status: 'pending',
    accuracy: 91.3,
    lastValidated: '2026-01-09',
    approvedBy: null,
    deployedAt: null
  }
];

const approvalQueue = [
  { id: 1, model: 'Chargeback Prediction v1.5.0', requestedBy: 'ML Team', date: '2026-01-09', priority: 'high' },
  { id: 2, model: 'Customer Segmentation v2.0', requestedBy: 'Analytics', date: '2026-01-08', priority: 'medium' },
  { id: 3, model: 'Revenue Forecast v1.2', requestedBy: 'Finance', date: '2026-01-07', priority: 'low' }
];

const auditLog = [
  { id: 1, action: 'Model Deployed', model: 'Fraud Detection v3.2.1', user: 'Dr. Kovács Anna', timestamp: '2026-01-05 14:32:15', status: 'success' },
  { id: 2, action: 'Model Rollback', model: 'Risk Scoring v2.0.9', user: 'Nagy Péter', timestamp: '2026-01-04 09:15:42', status: 'warning' },
  { id: 3, action: 'Approval Granted', model: 'Risk Scoring v2.1.0', user: 'Compliance Team', timestamp: '2026-01-03 16:45:00', status: 'success' },
  { id: 4, action: 'Model Rejected', model: 'Experimental v0.1', user: 'Security Officer', timestamp: '2026-01-02 11:20:33', status: 'error' }
];

export function AIGovernancePanel() {
  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktív Modellek</CardTitle>
            <Brain className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">3 pending approval</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Átlag Pontosság</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.4%</div>
            <p className="text-xs text-muted-foreground">+2.1% vs előző hónap</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jóváhagyásra Vár</CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">1 magas prioritású</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rollback-ek (30 nap)</CardTitle>
            <RotateCcw className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">Alacsony kockázat</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="models" className="space-y-4">
        <TabsList>
          <TabsTrigger value="models">Model Registry</TabsTrigger>
          <TabsTrigger value="approvals">Approval Queue</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Model Registry
              </CardTitle>
              <CardDescription>Aktív és pending modellek kezelése</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {aiModels.map((model) => (
                  <div key={model.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${model.status === 'active' ? 'bg-green-100' : 'bg-amber-100'}`}>
                        {model.status === 'active' ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <Clock className="h-5 w-5 text-amber-600" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium">{model.name}</div>
                        <div className="text-sm text-muted-foreground">
                          v{model.version} • Validált: {model.lastValidated}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm font-medium">Pontosság</div>
                        <div className="flex items-center gap-2">
                          <Progress value={model.accuracy} className="w-24 h-2" />
                          <span className="text-sm">{model.accuracy}%</span>
                        </div>
                      </div>
                      <Badge variant={model.status === 'active' ? 'default' : 'secondary'}>
                        {model.status === 'active' ? 'Aktív' : 'Pending'}
                      </Badge>
                      <Button variant="outline" size="sm">
                        <RotateCcw className="h-4 w-4 mr-1" />
                        Rollback
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approvals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                Jóváhagyási Sor
              </CardTitle>
              <CardDescription>Model deployment jóváhagyások kezelése</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {approvalQueue.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${
                        item.priority === 'high' ? 'bg-red-100' : 
                        item.priority === 'medium' ? 'bg-amber-100' : 'bg-blue-100'
                      }`}>
                        <AlertTriangle className={`h-5 w-5 ${
                          item.priority === 'high' ? 'text-red-600' : 
                          item.priority === 'medium' ? 'text-amber-600' : 'text-blue-600'
                        }`} />
                      </div>
                      <div>
                        <div className="font-medium">{item.model}</div>
                        <div className="text-sm text-muted-foreground">
                          Kérte: {item.requestedBy} • {item.date}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={
                        item.priority === 'high' ? 'destructive' : 
                        item.priority === 'medium' ? 'default' : 'secondary'
                      }>
                        {item.priority}
                      </Badge>
                      <Button variant="outline" size="sm">
                        <XCircle className="h-4 w-4 mr-1" />
                        Elutasít
                      </Button>
                      <Button size="sm">
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Jóváhagy
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Audit Trail
              </CardTitle>
              <CardDescription>Minden AI governance művelet naplózása</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {auditLog.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded-full ${
                        log.status === 'success' ? 'bg-green-100' : 
                        log.status === 'warning' ? 'bg-amber-100' : 'bg-red-100'
                      }`}>
                        {log.status === 'success' ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : log.status === 'warning' ? (
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{log.action}</div>
                        <div className="text-xs text-muted-foreground">{log.model}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm">{log.user}</div>
                      <div className="text-xs text-muted-foreground">{log.timestamp}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
