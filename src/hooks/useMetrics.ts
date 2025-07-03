
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

interface LiveMetrics {
  current_valuation: string;
  user_growth_rate: string;
  active_users: string | number;
  burn_rate: string;
  runway: string;
  arr: string;
  customer_satisfaction: string;
  churn_rate: string;
  ltv_cac_ratio: string;
  gross_margin: string;
  team_size?: number;
  mrr?: string;
  cac?: string;
  ltv?: string;
  net_revenue_retention?: string;
  pmf_score?: string;
  funding_stage?: string;
  last_updated?: string;
  api_source?: string;
  data_freshness?: string;
  next_update?: string;
  _source?: string;
  _warning?: string;
}

interface MetricsResponse {
  success: boolean;
  data: LiveMetrics;
  meta?: {
    generated_at: string;
    source: string;
    cache_duration: number;
    next_refresh: string;
  };
}

// Mock fallback data
const mockMetricsData: LiveMetrics = {
  current_valuation: "$18.4M",
  user_growth_rate: "14.2% MoM", 
  active_users: "8,450",
  burn_rate: "$42,000/month",
  runway: "11.2 months",
  arr: "$1.66M",
  customer_satisfaction: "94.2%",
  churn_rate: "2.1%",
  ltv_cac_ratio: "4.7x",
  gross_margin: "87.3%",
  _source: "fallback"
};

const API_BASE_URL = import.meta.env.VITE_METRICS_API_URL || 'http://localhost:8000';
const API_KEY = import.meta.env.VITE_METRICS_API_KEY || 'quantum2025-dev-key';

const fetchLiveMetrics = async (): Promise<LiveMetrics> => {
  try {
    console.log('🌐 Fetching live metrics from API...');
    
    const response = await fetch(`${API_BASE_URL}/api/metrics`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }

    const result: MetricsResponse = await response.json();
    
    if (result.success && result.data) {
      console.log('✅ Live metrics fetched successfully');
      return {
        ...result.data,
        _source: 'live_api'
      };
    } else {
      throw new Error('Invalid API response format');
    }
  } catch (error) {
    console.warn('⚠️ API fetch failed, using fallback data:', error);
    throw error; // Re-throw to let React Query handle the error
  }
};

export const useMetrics = (options: { 
  refetchInterval?: number;
  forceRefresh?: boolean;
} = {}) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { refetchInterval = 5 * 60 * 1000, forceRefresh = false } = options;

  const query = useQuery({
    queryKey: ['live-metrics'],
    queryFn: fetchLiveMetrics,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (was cacheTime)
    refetchInterval: refetchInterval,
    refetchOnWindowFocus: true,
    retry: (failureCount, error) => {
      // Only retry network errors, not API errors
      if (failureCount >= 2) return false;
      return error instanceof TypeError; // Network errors are typically TypeErrors
    },
    meta: {
      onError: (error: Error) => {
        console.error('❌ Metrics fetch error:', error);
        toast({
          title: "Metrikák betöltése sikertelen",
          description: "Fallback adatok használata. API kapcsolat ellenőrzése szükséges.",
          variant: "destructive",
        });
      }
    }
  });

  // Force refresh function for immediate data update
  const forceRefreshMetrics = async () => {
    try {
      console.log('🔄 Force refreshing metrics...');
      await queryClient.invalidateQueries({ queryKey: ['live-metrics'] });
      const result = await queryClient.refetchQueries({ queryKey: ['live-metrics'] });
      
      if (Array.isArray(result) && result.some(r => r.state.status === 'success')) {
        toast({
          title: "Metrikák frissítve",
          description: "Legfrissebb adatok betöltve.",
        });
      }
    } catch (error) {
      console.error('❌ Force refresh failed:', error);
    }
  };

  // Create snapshot for PDF generation
  const createSnapshot = async (): Promise<LiveMetrics> => {
    try {
      console.log('📸 Creating metrics snapshot...');
      
      const response = await fetch(`${API_BASE_URL}/api/metrics/snapshot`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result: MetricsResponse = await response.json();
        if (result.success && result.data) {
          return result.data;
        }
      }
      
      // Fallback to current cached data or mock data
      return query.data || mockMetricsData;
    } catch (error) {
      console.warn('⚠️ Snapshot creation failed, using current data:', error);
      return query.data || mockMetricsData;
    }
  };

  return {
    metrics: query.data || mockMetricsData,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    isLive: (query.data as LiveMetrics)?._source === 'live_api',
    lastUpdated: query.dataUpdatedAt,
    forceRefreshMetrics,
    createSnapshot,
    refetch: query.refetch
  };
};

export type { LiveMetrics };
