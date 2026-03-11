import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CloudflareAnalyticsPanel } from './CloudflareAnalyticsPanel';
import { SupabaseUsagePanel } from './SupabaseUsagePanel';
import { RateLimitPanel } from './RateLimitPanel';
import { CachePerformancePanel } from './CachePerformancePanel';
import { IspLatencyMonitor } from './IspLatencyMonitor';
import { NetworkHealthPanel } from './NetworkHealthPanel';
import { GlobalNetworkMap } from './GlobalNetworkMap';
import { Activity, Shield, Database, Gauge, Globe, Heart, Map } from 'lucide-react';

export const ApiUsageDashboard = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">API Usage & Network Intelligence</h2>
        <p className="text-muted-foreground">Cloudflare + Supabase infrastruktúra · Internet Performance Platform</p>
      </div>

      <Tabs defaultValue="cloudflare" className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="cloudflare" className="gap-2">
            <Shield className="h-4 w-4" />
            Cloudflare
          </TabsTrigger>
          <TabsTrigger value="supabase" className="gap-2">
            <Database className="h-4 w-4" />
            Supabase
          </TabsTrigger>
          <TabsTrigger value="cache" className="gap-2">
            <Gauge className="h-4 w-4" />
            Cache
          </TabsTrigger>
          <TabsTrigger value="isp-latency" className="gap-2">
            <Globe className="h-4 w-4" />
            ISP Latency
          </TabsTrigger>
          <TabsTrigger value="network-health" className="gap-2">
            <Heart className="h-4 w-4" />
            Health Score
          </TabsTrigger>
          <TabsTrigger value="global-map" className="gap-2">
            <Map className="h-4 w-4" />
            Global Map
          </TabsTrigger>
          <TabsTrigger value="rate-limits" className="gap-2">
            <Activity className="h-4 w-4" />
            Rate Limits
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cloudflare">
          <CloudflareAnalyticsPanel />
        </TabsContent>

        <TabsContent value="supabase">
          <SupabaseUsagePanel />
        </TabsContent>

        <TabsContent value="cache">
          <CachePerformancePanel />
        </TabsContent>

        <TabsContent value="isp-latency">
          <IspLatencyMonitor />
        </TabsContent>

        <TabsContent value="network-health">
          <NetworkHealthPanel />
        </TabsContent>

        <TabsContent value="global-map">
          <GlobalNetworkMap />
        </TabsContent>

        <TabsContent value="rate-limits">
          <RateLimitPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
};
