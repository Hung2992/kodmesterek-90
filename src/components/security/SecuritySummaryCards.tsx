import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SecurityClient } from "@/lib/security-client";
import { useSecurityRealtime } from "@/hooks/useSecurityRealtime";
import { 
  Shield, 
  AlertTriangle, 
  Server, 
  Activity,
  Users,
  CheckCircle,
  AlertCircle,
  Clock
} from "lucide-react";

export function SecuritySummaryCards() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ['security-summary'],
    queryFn: () => SecurityClient.getSecuritySummary(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { 
    getUnresolvedAlerts, 
    getCriticalAlerts,
    getOfflineMachines 
  } = useSecurityRealtime();

  // Real-time data overlays
  const unresolvedCount = getUnresolvedAlerts().length;
  const criticalCount = getCriticalAlerts().length;
  const offlineCount = getOfflineMachines().length;

  const cards = [
    {
      title: "Total Machines",
      value: summary?.totalMachines || 0,
      subtitle: `${(summary?.onlineMachines || 0)} online, ${offlineCount} offline`,
      icon: Server,
      variant: offlineCount > 0 ? "warning" : "success" as const,
      trend: offlineCount > 0 ? "down" : "stable" as const
    },
    {
      title: "Active Alerts", 
      value: unresolvedCount || summary?.unresolvedAlerts || 0,
      subtitle: `${criticalCount} critical alerts`,
      icon: AlertTriangle,
      variant: criticalCount > 0 ? "destructive" : unresolvedCount > 0 ? "warning" : "success" as const,
      trend: criticalCount > 0 ? "up" : "stable" as const
    },
    {
      title: "System Health",
      value: summary ? Math.round((summary.onlineMachines / summary.totalMachines) * 100) : 0,
      subtitle: "Operational status",
      icon: Activity,
      variant: (summary?.onlineMachines || 0) / (summary?.totalMachines || 1) > 0.9 ? "success" : "warning" as const,
      trend: "stable" as const,
      suffix: "%"
    },
    {
      title: "Security Score",
      value: summary ? Math.max(0, 100 - (criticalCount * 20) - (unresolvedCount * 5)) : 100,
      subtitle: "Overall security rating", 
      icon: Shield,
      variant: criticalCount === 0 && unresolvedCount === 0 ? "success" : "warning" as const,
      trend: criticalCount > 0 ? "down" : "stable" as const,
      suffix: "/100"
    }
  ];

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium bg-muted h-4 w-24 rounded"></CardTitle>
              <div className="h-4 w-4 bg-muted rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted w-16 rounded mb-1"></div>
              <div className="h-3 bg-muted w-32 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const isPositive = card.variant === "success";
        const isCritical = card.variant === "destructive";
        
        return (
          <Card key={index} className={`relative overflow-hidden ${
            isCritical ? "border-destructive/50 bg-destructive/5" : 
            card.variant === "warning" ? "border-warning/50 bg-warning/5" : 
            "border-success/50 bg-success/5"
          }`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <Icon className={`h-4 w-4 ${
                isCritical ? "text-destructive" :
                card.variant === "warning" ? "text-warning" :
                "text-success"
              }`} />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className={`text-2xl font-bold ${
                  isCritical ? "text-destructive" :
                  card.variant === "warning" ? "text-warning" :
                  "text-success"
                }`}>
                  {card.value}
                  {card.suffix && <span className="text-sm text-muted-foreground">{card.suffix}</span>}
                </div>
                
                {card.trend !== "stable" && (
                  <Badge 
                    variant={card.trend === "up" ? "destructive" : "secondary"}
                    className={`text-xs px-1 py-0 ${
                      card.trend === "down" ? "bg-success text-success-foreground" : ""
                    }`}
                  >
                    {card.trend === "up" ? "↑" : "↓"}
                  </Badge>
                )}
              </div>
              
              <p className="text-xs text-muted-foreground mt-1">
                {card.subtitle}
              </p>
              
              {/* Real-time indicator */}
              <div className="absolute top-2 right-8">
                <div className={`w-2 h-2 rounded-full animate-pulse ${
                  isPositive ? "bg-success" : isCritical ? "bg-destructive" : "bg-warning"
                }`} />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}