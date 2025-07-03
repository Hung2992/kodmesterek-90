
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMetrics } from '../useMetrics';
import { useToast } from '../use-toast';

// Mock the toast hook
jest.mock('../use-toast', () => ({
  useToast: jest.fn(() => ({
    toast: jest.fn()
  }))
}));

// Mock fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Mock environment variables
const originalEnv = process.env;
beforeEach(() => {
  process.env = {
    ...originalEnv,
    VITE_METRICS_API_URL: 'http://test-api.com',
    VITE_METRICS_API_KEY: 'test-key'
  };
});

afterEach(() => {
  process.env = originalEnv;
  jest.clearAllMocks();
});

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useMetrics', () => {
  const mockMetricsData = {
    success: true,
    data: {
      current_valuation: "$10M",
      user_growth_rate: "10%",
      active_users: "1000",
      burn_rate: "$20k",
      runway: "12 months",
      arr: "$500k",
      customer_satisfaction: "95%",
      churn_rate: "3%",
      ltv_cac_ratio: "4.0x",
      gross_margin: "85%",
      _source: "live_api"
    }
  };

  it('should fetch and return live metrics successfully', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockMetricsData),
    });

    const { result } = renderHook(() => useMetrics(), {
      wrapper: createWrapper(),
    });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.metrics.current_valuation).toBe('$10M');
    expect(result.current.isLive).toBe(true);
    expect(result.current.isError).toBe(false);
  });

  it('should fallback to mock data when API fails', async () => {
    mockFetch.mockRejectedValueOnce(new Error('API Error'));

    const { result } = renderHook(() => useMetrics(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Should use fallback data
    expect(result.current.metrics.current_valuation).toBe('$18.4M'); // From mock data
    expect(result.current.isLive).toBe(false);
    expect(result.current.isError).toBe(true);
  });

  it('should create snapshot correctly', async () => {
    const snapshotData = {
      ...mockMetricsData,
      data: { ...mockMetricsData.data, _source: 'snapshot' }
    };

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockMetricsData),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(snapshotData),
      });

    const { result } = renderHook(() => useMetrics(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const snapshot = await result.current.createSnapshot();
    
    expect(snapshot.current_valuation).toBe('$10M');
    expect(mockFetch).toHaveBeenCalledWith(
      'http://test-api.com/api/metrics/snapshot',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer test-key'
        })
      })
    );
  });

  it('should handle force refresh', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockMetricsData),
    });

    const { result } = renderHook(() => useMetrics(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await result.current.forceRefreshMetrics();

    // Should have called the API again
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
