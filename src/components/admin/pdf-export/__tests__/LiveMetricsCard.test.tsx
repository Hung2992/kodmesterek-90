
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { LiveMetricsCard } from '../LiveMetricsCard';
import { useMetrics } from '@/hooks/useMetrics';
import { LiveMetrics } from '@/hooks/useMetrics';

// Mock the useMetrics hook
jest.mock('@/hooks/useMetrics');
const mockUseMetrics = useMetrics as jest.MockedFunction<typeof useMetrics>;

// Complete mock data that satisfies the LiveMetrics interface
const createMockMetrics = (overrides: Partial<LiveMetrics> = {}): LiveMetrics => ({
  current_valuation: '$10M',
  user_growth_rate: '10%',
  active_users: '1000',
  burn_rate: '$20k',
  runway: '12 months',
  arr: '$500k',
  customer_satisfaction: '95%',
  churn_rate: '3%',
  ltv_cac_ratio: '4.0x',
  gross_margin: '85%',
  ...overrides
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

describe('LiveMetricsCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading state', () => {
    mockUseMetrics.mockReturnValue({
      metrics: createMockMetrics(),
      isLoading: true,
      isError: false,
      error: null,
      isLive: false,
      lastUpdated: 0,
      forceRefreshMetrics: jest.fn(),
      createSnapshot: jest.fn(),
      refetch: jest.fn(),
    });

    const wrapper = createWrapper();
    render(<LiveMetricsCard />, { wrapper });
    
    expect(screen.getByText(/Metrikák betöltése.../i)).toBeInTheDocument();
    expect(screen.getByRole('generic', { name: /loading/i }) || screen.getByText(/betöltése/i)).toBeInTheDocument();
  });

  it('shows error state with retry button', () => {
    const mockForceRefresh = jest.fn();
    
    mockUseMetrics.mockReturnValue({
      metrics: createMockMetrics(),
      isLoading: false,
      isError: true,
      error: new Error('API Error'),
      isLive: false,
      lastUpdated: 0,
      forceRefreshMetrics: mockForceRefresh,
      createSnapshot: jest.fn(),
      refetch: jest.fn(),
    });

    const wrapper = createWrapper();
    render(<LiveMetricsCard />, { wrapper });
    
    expect(screen.getByText(/Hiba a metrikák betöltésében/i)).toBeInTheDocument();
    
    const retryButton = screen.getByText(/Újrapróbálás/i);
    expect(retryButton).toBeInTheDocument();
    
    fireEvent.click(retryButton);
    expect(mockForceRefresh).toHaveBeenCalled();
  });

  it('renders live metrics correctly', () => {
    const mockMetrics = createMockMetrics({
      current_valuation: '$12M',
      churn_rate: '2%',
      user_growth_rate: '15%',
      active_users: '5000',
      _source: 'live_api'
    });

    mockUseMetrics.mockReturnValue({
      metrics: mockMetrics,
      isLoading: false,
      isError: false,
      error: null,
      isLive: true,
      lastUpdated: Date.now(),
      forceRefreshMetrics: jest.fn(),
      createSnapshot: jest.fn(),
      refetch: jest.fn(),
    });

    const wrapper = createWrapper();
    render(<LiveMetricsCard />, { wrapper });
    
    expect(screen.getByText('LIVE')).toBeInTheDocument();
    expect(screen.getByText('$12M')).toBeInTheDocument();
    expect(screen.getByText('2%')).toBeInTheDocument();
    expect(screen.getByText(/current valuation/i)).toBeInTheDocument();
    expect(screen.getByText(/churn rate/i)).toBeInTheDocument();
  });

  it('shows fallback data indicator when not live', () => {
    const mockMetrics = createMockMetrics({
      current_valuation: '$18.4M',
      churn_rate: '2.1%',
      _source: 'fallback',
      _warning: 'Using fallback data'
    });

    mockUseMetrics.mockReturnValue({
      metrics: mockMetrics,
      isLoading: false,
      isError: false,
      error: null,
      isLive: false,
      lastUpdated: Date.now(),
      forceRefreshMetrics: jest.fn(),
      createSnapshot: jest.fn(),
      refetch: jest.fn(),
    });

    const wrapper = createWrapper();
    render(<LiveMetricsCard />, { wrapper });
    
    expect(screen.getByText('FALLBACK')).toBeInTheDocument();
    expect(screen.getByText('Using fallback data')).toBeInTheDocument();
    expect(screen.getByText('$18.4M')).toBeInTheDocument();
  });

  it('handles refresh button click', () => {
    const mockForceRefresh = jest.fn();
    
    mockUseMetrics.mockReturnValue({
      metrics: createMockMetrics({ current_valuation: '$10M' }),
      isLoading: false,
      isError: false,
      error: null,
      isLive: true,
      lastUpdated: Date.now(),
      forceRefreshMetrics: mockForceRefresh,
      createSnapshot: jest.fn(),
      refetch: jest.fn(),
    });

    const wrapper = createWrapper();
    render(<LiveMetricsCard />, { wrapper });
    
    const refreshButton = screen.getByText(/Frissítés/i);
    fireEvent.click(refreshButton);
    
    expect(mockForceRefresh).toHaveBeenCalled();
  });
});
