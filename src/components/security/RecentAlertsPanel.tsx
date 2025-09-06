import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SecurityClient } from "@/lib/security-client";
import { useSecurityRealtime } from "@/hooks/useSecurityRealtime";
import { AlertWithMachine } from "@/types/security";
import { 
  AlertTriangle, 
  Clock, 
  Server,
  CheckCircle,
  Eye,
  ArrowRight
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";

export function RecentAlertsPanel() {
  const [processingAlert, setProcessingAlert] = useState<number | null>(null);
  
  const { data: alerts, isLoading, refetch } = useQuery({
    queryKey: ['active-alerts-with-machines'],
    queryFn: () => SecurityClient.getActiveAlertsWithMachines(),
    refetchInterval: 15000, // Refresh every 15 seconds
  });

  const { getUnresolvedAlerts, getCriticalAlerts } = useSecurityRealtime();
  
  // Use real-time data if available, fallback to query data
  const realtimeAlerts = getUnresolvedAlerts();
  const displayAlerts: AlertWithMachine[] = realtimeAlerts.length > 0 ? 
    realtimeAlerts.map(alert => ({ ...alert, machines: undefined })).slice(0, 5) : 
    (alerts || []).slice(0, 5);

  const handleAcknowledge = async (alertId: number) => {
    try {
      setProcessingAlert(alertId);
      await SecurityClient.acknowledgeAlert(alertId, { comment: "Acknowledged from dashboard" });
      toast({
        title: "Alert Acknowledged",
        description: "Alert has been acknowledged successfully",
      });
      refetch();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to acknowledge alert",
        variant: "destructive",
      });
    } finally {
      setProcessingAlert(null);
    }
  };

  const handleResolve = async (alertId: number) => {
    try {
      setProcessingAlert(alertId);
      await SecurityClient.resolveAlert(alertId, { comment: "Resolved from dashboard" });
      toast({
        title: "Alert Resolved",
        description: "Alert has been resolved successfully",
      });
      refetch();
    } catch (error) {
      toast({
        title: "Error", 
        description: "Failed to resolve alert",
        variant: "destructive",
      });
    } finally {
      setProcessingAlert(null);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return AlertTriangle;
      case 'high': return AlertTriangle;
      default: return AlertTriangle;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Recent Critical Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted w-3/4 rounded mb-2"></div>
                <div className="h-3 bg-muted w-1/2 rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Recent Critical Alerts
          {displayAlerts.length > 0 && (
            <Badge variant="destructive" className="ml-2">
              {displayAlerts.length}
            </Badge>
          )}
        </CardTitle>
        
        <Button variant="outline" size="sm" className="gap-2">
          <Eye className="h-4 w-4" />
          View All
          <ArrowRight className="h-4 w-4" />
        </Button>
      </CardHeader>
      
      <CardContent>
        {displayAlerts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 text-success" />
            <p className="text-sm">No active alerts - all systems operational</p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayAlerts.map((alert) => {
              const SeverityIcon = getSeverityIcon(alert.severity);
              const isProcessing = processingAlert === alert.id;
              
              return (
                <div 
                  key={alert.id} 
                  className={`p-4 rounded-lg border transition-all ${
                    alert.severity === 'critical' ? 'border-destructive/50 bg-destructive/5' :
                    alert.severity === 'high' ? 'border-destructive/30 bg-destructive/5' :
                    'border-border bg-card'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <SeverityIcon className={`h-4 w-4 ${
                          alert.severity === 'critical' ? 'text-destructive' :
                          alert.severity === 'high' ? 'text-destructive' :
                          'text-warning'
                        }`} />
                        
                        <Badge variant={getSeverityColor(alert.severity) as any}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                        
                        {alert.machines && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Server className="h-3 w-3" />
                            {alert.machines.name}
                          </div>
                        )}
                      </div>
                      
                      <h4 className="font-medium text-sm mb-1 truncate">
                        {alert.title}
                      </h4>
                      
                      {alert.description && (
                        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                          {alert.description}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(alert.created_at))} ago
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      {!alert.is_acknowledged && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAcknowledge(alert.id)}
                          disabled={isProcessing}
                          className="text-xs"
                        >
                          {isProcessing ? "..." : "ACK"}
                        </Button>
                      )}
                      
                      {!alert.is_resolved && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleResolve(alert.id)}
                          disabled={isProcessing}
                          className="text-xs"
                        >
                          {isProcessing ? "..." : "RESOLVE"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}