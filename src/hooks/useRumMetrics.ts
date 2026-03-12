import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface RumIspSummary {
  isp_name: string;
  asn: string;
  ip_country: string;
  avg_latency: number;
  avg_ttfb: number;
  avg_fcp: number;
  cache_hit_ratio: number;
  request_count: number;
}

export function useRumMetrics(hours = 24) {
  return useQuery({
    queryKey: ['rum-metrics', hours],
    queryFn: async (): Promise<RumIspSummary[]> => {
      const since = new Date(Date.now() - hours * 3600000).toISOString();

      const { data, error } = await supabase
        .from('rum_metrics')
        .select('isp_name, asn, ip_country, total_latency_ms, ttfb_ms, fcp_ms, cache_hit')
        .gte('created_at', since)
        .not('isp_name', 'is', null) as any;

      if (error) throw error;
      if (!data?.length) return [];

      // Group by ISP
      const grouped: Record<string, any[]> = {};
      for (const row of data) {
        const key = row.isp_name || 'Unknown';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(row);
      }

      return Object.entries(grouped).map(([isp, rows]) => ({
        isp_name: isp,
        asn: rows[0].asn || '',
        ip_country: rows[0].ip_country || '',
        avg_latency: Math.round(rows.reduce((s: number, r: any) => s + (r.total_latency_ms || 0), 0) / rows.length),
        avg_ttfb: Math.round(rows.reduce((s: number, r: any) => s + (r.ttfb_ms || 0), 0) / rows.length),
        avg_fcp: Math.round(rows.reduce((s: number, r: any) => s + (r.fcp_ms || 0), 0) / rows.length),
        cache_hit_ratio: Math.round((rows.filter((r: any) => r.cache_hit).length / rows.length) * 100),
        request_count: rows.length,
      })).sort((a, b) => b.request_count - a.request_count);
    },
    refetchInterval: 60000,
    staleTime: 30000,
  });
}

export function useRumTimeline(hours = 24) {
  return useQuery({
    queryKey: ['rum-timeline', hours],
    queryFn: async () => {
      const since = new Date(Date.now() - hours * 3600000).toISOString();

      const { data, error } = await supabase
        .from('rum_metrics')
        .select('created_at, total_latency_ms, ttfb_ms, cache_hit')
        .gte('created_at', since)
        .order('created_at', { ascending: true }) as any;

      if (error) throw error;
      if (!data?.length) return [];

      // Bucket into hourly intervals
      const buckets: Record<string, { latencies: number[]; cacheHits: number; total: number }> = {};
      for (const row of data) {
        const hour = new Date(row.created_at).toISOString().slice(0, 13) + ':00';
        if (!buckets[hour]) buckets[hour] = { latencies: [], cacheHits: 0, total: 0 };
        buckets[hour].latencies.push(row.total_latency_ms || 0);
        if (row.cache_hit) buckets[hour].cacheHits++;
        buckets[hour].total++;
      }

      return Object.entries(buckets).map(([time, b]) => ({
        time: time.slice(11, 16),
        avgLatency: Math.round(b.latencies.reduce((s, v) => s + v, 0) / b.latencies.length),
        cacheHitRatio: Math.round((b.cacheHits / b.total) * 100),
        requests: b.total,
      }));
    },
    refetchInterval: 60000,
    staleTime: 30000,
  });
}
