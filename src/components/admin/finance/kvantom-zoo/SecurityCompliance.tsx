import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Shield, 
  Lock, 
  CheckCircle2, 
  AlertTriangle,
  FileCheck,
  KeyRound,
  Server,
  Eye
} from "lucide-react";

interface ComplianceItem {
  id: string;
  name: string;
  description: string;
  status: "compliant" | "pending" | "warning" | "non-compliant";
  level: "critical" | "high" | "medium" | "low";
  lastAudit: string;
  nextAudit: string;
}

const complianceItems: ComplianceItem[] = [
  {
    id: "pci-dss",
    name: "PCI-DSS Level 1",
    description: "Payment Card Industry Data Security Standard",
    status: "compliant",
    level: "critical",
    lastAudit: "2024-01-15",
    nextAudit: "2025-01-15"
  },
  {
    id: "pci-saq",
    name: "PCI-SAQ A",
    description: "Self-Assessment Questionnaire",
    status: "compliant",
    level: "critical",
    lastAudit: "2024-02-01",
    nextAudit: "2025-02-01"
  },
  {
    id: "gdpr",
    name: "GDPR",
    description: "General Data Protection Regulation",
    status: "compliant",
    level: "high",
    lastAudit: "2024-03-01",
    nextAudit: "2025-03-01"
  },
  {
    id: "iso27001",
    name: "ISO 27001",
    description: "Information Security Management",
    status: "pending",
    level: "high",
    lastAudit: "2024-01-01",
    nextAudit: "2024-12-01"
  },
  {
    id: "soc2",
    name: "SOC 2 Type II",
    description: "Service Organization Control",
    status: "pending",
    level: "medium",
    lastAudit: "2023-12-01",
    nextAudit: "2024-12-01"
  }
];

const securityMetrics = [
  { name: "Titkosítás", value: 100, icon: <Lock className="h-4 w-4" />, status: "AES-256" },
  { name: "Hozzáférés kontroll", value: 98, icon: <KeyRound className="h-4 w-4" />, status: "RBAC aktív" },
  { name: "Audit log", value: 100, icon: <Eye className="h-4 w-4" />, status: "Teljes" },
  { name: "Infrastruktúra", value: 95, icon: <Server className="h-4 w-4" />, status: "Védett" },
];

export function SecurityCompliance() {
  const getStatusBadge = (status: ComplianceItem["status"]) => {
    switch (status) {
      case "compliant":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle2 className="h-3 w-3 mr-1" />Megfelelő</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><AlertTriangle className="h-3 w-3 mr-1" />Folyamatban</Badge>;
      case "warning":
        return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30"><AlertTriangle className="h-3 w-3 mr-1" />Figyelmeztetés</Badge>;
      case "non-compliant":
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><AlertTriangle className="h-3 w-3 mr-1" />Nem megfelelő</Badge>;
    }
  };

  const getLevelColor = (level: ComplianceItem["level"]) => {
    switch (level) {
      case "critical": return "text-red-400";
      case "high": return "text-orange-400";
      case "medium": return "text-yellow-400";
      case "low": return "text-green-400";
    }
  };

  const overallScore = 94;
  const compliantCount = complianceItems.filter(i => i.status === "compliant").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500">
          <Shield className="h-6 w-6 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold">Biztonság & Compliance</h3>
          <p className="text-muted-foreground text-sm">PCI-DSS, PCI-SAQ, GDPR megfelelőség</p>
        </div>
      </div>

      {/* Overall Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-green-500/20 md:col-span-2">
          <CardHeader className="pb-2">
            <CardDescription>Összesített biztonsági pontszám</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="none" className="text-muted" />
                  <circle 
                    cx="64" cy="64" r="56" 
                    stroke="currentColor" 
                    strokeWidth="8" 
                    fill="none" 
                    strokeDasharray={`${overallScore * 3.52} 352`}
                    className="text-green-500" 
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-green-400">{overallScore}%</span>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-lg font-medium mb-2">Kiváló állapot</p>
                <p className="text-sm text-muted-foreground mb-4">
                  {compliantCount}/{complianceItems.length} szabvány teljesítve
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {securityMetrics.map(metric => (
                    <div key={metric.name} className="flex items-center gap-2 text-sm">
                      <div className="p-1 rounded bg-green-500/20 text-green-400">{metric.icon}</div>
                      <span className="text-muted-foreground">{metric.name}:</span>
                      <span className="text-green-400">{metric.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Következő audit</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-400">45</p>
              <p className="text-sm text-muted-foreground">nap múlva</p>
              <div className="mt-4 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                <p className="text-sm font-medium">ISO 27001</p>
                <p className="text-xs text-muted-foreground">2024.12.01</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Items */}
      <Card className="border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-purple-500" />
            Szabványok és tanúsítványok
          </CardTitle>
          <CardDescription>Aktuális megfelelőségi státusz</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {complianceItems.map(item => (
              <div 
                key={item.id} 
                className="flex items-center justify-between p-4 rounded-xl border border-muted bg-muted/10 hover:bg-muted/20 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${item.status === 'compliant' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{item.name}</p>
                      <span className={`text-xs ${getLevelColor(item.level)}`}>({item.level})</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right text-sm">
                    <p className="text-muted-foreground">Utolsó: {item.lastAudit}</p>
                    <p className="text-muted-foreground">Következő: {item.nextAudit}</p>
                  </div>
                  {getStatusBadge(item.status)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Security Metrics */}
      <Card className="border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-lg">Biztonsági metrikák</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {securityMetrics.map(metric => (
              <div key={metric.name} className="p-4 rounded-xl border border-muted">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 rounded-lg bg-green-500/20 text-green-400">{metric.icon}</div>
                  <span className="font-medium">{metric.name}</span>
                </div>
                <Progress value={metric.value} className="h-2 mb-2" />
                <p className="text-sm text-muted-foreground">{metric.value}%</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
