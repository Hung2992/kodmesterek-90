import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CloudflareAnalyticsPanel } from './CloudflareAnalyticsPanel';
import { SupabaseUsagePanel } from './SupabaseUsagePanel';
import { RateLimitPanel } from './RateLimitPanel';
import { CachePerformancePanel } from './CachePerformancePanel';
import { Activity, Shield, Database, Gauge } from 'lucide-react';

export const ApiUsageDashboard = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">API Usage & Monitoring</h2>
        <p className="text-muted-foreground">Cloudflare + Supabase infrastruktúra áttekintés</p>
      </div>

      <Tabs defaultValue="cloudflare" className="space-y-4">
        <TabsList>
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
            Cache Performance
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

        <TabsContent value="rate-limits">
          <RateLimitPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
};
