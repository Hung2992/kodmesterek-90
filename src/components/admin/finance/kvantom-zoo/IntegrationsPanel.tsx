import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Plug, 
  Database, 
  Users, 
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Zap
} from "lucide-react";

interface Integration {
  id: string;
  name: string;
  type: "erp" | "crm" | "accounting" | "api";
  description: string;
  status: "connected" | "disconnected" | "syncing" | "error";
  lastSync: string | null;
  recordsSynced: number;
  enabled: boolean;
}

const integrations: Integration[] = [
  {
    id: "sap",
    name: "SAP Business One",
    type: "erp",
    description: "Vállalati erőforrás-tervezés",
    status: "connected",
    lastSync: "2024-10-15 14:30",
    recordsSynced: 15420,
    enabled: true
  },
  {
    id: "salesforce",
    name: "Salesforce CRM",
    type: "crm",
    description: "Ügyfélkapcsolat-kezelés",
    status: "connected",
    lastSync: "2024-10-15 14:25",
    recordsSynced: 8750,
    enabled: true
  },
  {
    id: "nav",
    name: "Microsoft Dynamics NAV",
    type: "erp",
    description: "Pénzügyi és kereskedelmi modul",
    status: "syncing",
    lastSync: "2024-10-15 14:00",
    recordsSynced: 12300,
    enabled: true
  },
  {
    id: "quickbooks",
    name: "QuickBooks Online",
    type: "accounting",
    description: "Könyvelési szoftver",
    status: "connected",
    lastSync: "2024-10-15 13:45",
    recordsSynced: 5600,
    enabled: true
  },
  {
    id: "hubspot",
    name: "HubSpot CRM",
    type: "crm",
    description: "Marketing és értékesítés",
    status: "disconnected",
    lastSync: null,
    recordsSynced: 0,
    enabled: false
  },
  {
    id: "stripe",
    name: "Stripe Connect",
    type: "api",
    description: "Fizetési platform API",
    status: "connected",
    lastSync: "2024-10-15 14:35",
    recordsSynced: 25000,
    enabled: true
  }
];

export function IntegrationsPanel() {
  const [integrationList, setIntegrationList] = useState(integrations);

  const getStatusBadge = (status: Integration["status"]) => {
    switch (status) {
      case "connected":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle2 className="h-3 w-3 mr-1" />Csatlakozva</Badge>;
      case "syncing":
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><RefreshCw className="h-3 w-3 mr-1 animate-spin" />Szinkronizálás</Badge>;
      case "disconnected":
        return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30"><XCircle className="h-3 w-3 mr-1" />Nincs csatlakozva</Badge>;
      case "error":
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="h-3 w-3 mr-1" />Hiba</Badge>;
    }
  };

  const getTypeIcon = (type: Integration["type"]) => {
    switch (type) {
      case "erp": return <Database className="h-5 w-5" />;
      case "crm": return <Users className="h-5 w-5" />;
      case "accounting": return <FileSpreadsheet className="h-5 w-5" />;
      case "api": return <Zap className="h-5 w-5" />;
    }
  };

  const getTypeLabel = (type: Integration["type"]) => {
    switch (type) {
      case "erp": return "ERP";
      case "crm": return "CRM";
      case "accounting": return "Könyvelés";
      case "api": return "API";
    }
  };

  const connectedCount = integrationList.filter(i => i.status === "connected").length;
  const totalRecords = integrationList.reduce((sum, i) => sum + i.recordsSynced, 0);

  const toggleIntegration = (id: string) => {
    setIntegrationList(prev => prev.map(i => 
      i.id === id ? { ...i, enabled: !i.enabled, status: !i.enabled ? "connected" : "disconnected" } : i
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500">
            <Plug className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold">ERP/CRM Integrációk</h3>
            <p className="text-muted-foreground text-sm">Külső rendszer kapcsolatok</p>
          </div>
        </div>
        <Button variant="outline" className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10">
          <RefreshCw className="h-4 w-4 mr-2" />
          Összes szinkronizálása
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-green-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Aktív integrációk</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-400">{connectedCount}/{integrationList.length}</p>
          </CardContent>
        </Card>

        <Card className="border-blue-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Szinkronizált rekordok</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-400">{totalRecords.toLocaleString("hu-HU")}</p>
          </CardContent>
        </Card>

        <Card className="border-purple-500/20">
          <CardHeader className="pb-2">
            <CardDescription>ERP rendszerek</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-purple-400">{integrationList.filter(i => i.type === "erp").length}</p>
          </CardContent>
        </Card>

        <Card className="border-orange-500/20">
          <CardHeader className="pb-2">
            <CardDescription>CRM rendszerek</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-orange-400">{integrationList.filter(i => i.type === "crm").length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Integrations List */}
      <Card className="border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-lg">Csatlakoztatott rendszerek</CardTitle>
          <CardDescription>Manage your external system connections</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {integrationList.map(integration => (
              <div 
                key={integration.id}
                className={`flex items-center justify-between p-4 rounded-xl border ${integration.enabled ? 'border-green-500/20 bg-green-500/5' : 'border-muted bg-muted/10'}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${integration.enabled ? 'bg-green-500/20 text-green-400' : 'bg-muted text-muted-foreground'}`}>
                    {getTypeIcon(integration.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{integration.name}</p>
                      <Badge variant="outline" className="text-xs">{getTypeLabel(integration.type)}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{integration.description}</p>
                    {integration.lastSync && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Clock className="h-3 w-3" />
                        Utolsó szinkron: {integration.lastSync}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {integration.recordsSynced > 0 && (
                    <div className="text-right">
                      <p className="text-sm font-medium">{integration.recordsSynced.toLocaleString("hu-HU")}</p>
                      <p className="text-xs text-muted-foreground">rekord</p>
                    </div>
                  )}
                  {getStatusBadge(integration.status)}
                  <Switch 
                    checked={integration.enabled}
                    onCheckedChange={() => toggleIntegration(integration.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
