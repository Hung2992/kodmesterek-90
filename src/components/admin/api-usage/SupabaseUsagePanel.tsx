import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Database, Users, HardDrive, Zap } from 'lucide-react';

export const SupabaseUsagePanel = () => {
  const { data: usageLogs } = useQuery({
    queryKey: ['supabase-usage-stats'],
    queryFn: async () => {
      // Get API usage stats from our tracking table
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 86400000);

      const { count: totalCalls } = await supabase
        .from('api_usage_logs')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', weekAgo.toISOString());

      const { count: todayCalls } = await supabase
        .from('api_usage_logs')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', new Date(now.setHours(0, 0, 0, 0)).toISOString());

      return {
        weeklyApiCalls: totalCalls || 0,
        dailyApiCalls: todayCalls || 0,
      };
    },
    refetchInterval: 60000,
  });

  // Supabase free tier limits (approximate)
  const limits = {
    database: { used: 0.12, limit: 0.5, unit: 'GB', label: 'Database méret' },
    storage: { used: 0.05, limit: 1, unit: 'GB', label: 'Storage' },
    bandwidth: { used: 1.2, limit: 5, unit: 'GB', label: 'Bandwidth' },
    edgeFunctions: { used: usageLogs?.dailyApiCalls || 0, limit: 500000, unit: 'invocations', label: 'Edge Function hívások' },
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-primary/10">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{usageLogs?.dailyApiCalls || 0}</p>
              <p className="text-sm text-muted-foreground">Mai API hívások</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-secondary/10">
              <Database className="h-6 w-6 text-secondary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{usageLogs?.weeklyApiCalls || 0}</p>
              <p className="text-sm text-muted-foreground">Heti API hívások</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Supabase Kvóta Használat</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(limits).map(([key, item]) => {
            const pct = Math.min((item.used / item.limit) * 100, 100);
            return (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">{item.label}</span>
                  <span className="text-muted-foreground">
                    {typeof item.used === 'number' && item.used < 1000
                      ? item.used
                      : `${(item.used as number / 1000).toFixed(1)}K`} / {item.limit.toLocaleString()} {item.unit}
                  </span>
                </div>
                <Progress value={pct} className="h-2" />
              </div>
            );
          })}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        ℹ️ A kvóta értékek becsültek. Pontos adatokért lásd a{' '}
        <a href="https://supabase.com/dashboard/project/tnjoaoofknmvttqmprxy/settings/billing/usage" target="_blank" rel="noopener" className="text-primary underline">
          Supabase Dashboard
        </a>-ot.
      </p>
    </div>
  );
};
