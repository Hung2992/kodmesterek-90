import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SecuritySummaryCards } from "./SecuritySummaryCards";
import { RecentAlertsPanel } from "./RecentAlertsPanel";
import { 
  Shield,
  Settings,
  BarChart3,
  Users,
  RefreshCw
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { SecurityClient } from "@/lib/security-client";

export function SecurityDashboard() {
  const { refetch: refetchSummary, isRefetching } = useQuery({
    queryKey: ['security-summary'],
    queryFn: () => SecurityClient.getSecuritySummary(),
  });

  const handleRefresh = () => {
    refetchSummary();
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Security Dashboard</h1>
              <p className="text-muted-foreground">
                Real-time security monitoring and alert management
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefetching}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          
          <Button variant="outline" size="sm" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </Button>
          
          <Button variant="outline" size="sm" className="gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <SecuritySummaryCards />

      {/* Main Dashboard Grid */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Recent Alerts Panel - Takes 2/3 width on large screens */}
        <div className="lg:col-span-2">
          <RecentAlertsPanel />
        </div>
        
        {/* Quick Actions Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start gap-2" variant="outline">
                <Shield className="h-4 w-4" />
                View All Alerts
              </Button>
              <Button className="w-full justify-start gap-2" variant="outline">
                <BarChart3 className="h-4 w-4" />
                Machine Status
              </Button>
              <Button className="w-full justify-start gap-2" variant="outline">
                <Users className="h-4 w-4" />
                User Management
              </Button>
              <Button className="w-full justify-start gap-2" variant="outline">
                <Settings className="h-4 w-4" />
                System Settings
              </Button>
            </CardContent>
          </Card>

          {/* System Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">System Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span>Security Engine</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                    <span className="text-success">Online</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>Alert System</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                    <span className="text-success">Active</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>Real-time Monitor</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                    <span className="text-success">Connected</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>Database</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                    <span className="text-success">Healthy</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}