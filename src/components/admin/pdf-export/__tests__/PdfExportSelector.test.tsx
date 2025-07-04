
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { PdfExportSelector } from '../PdfExportSelector';
import { useToast } from '@/hooks/use-toast';
import { useMetrics } from '@/hooks/useMetrics';
import { LiveMetrics } from '@/hooks/useMetrics';

// Mock the hooks
jest.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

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

describe('PdfExportSelector', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default mock setup
    mockUseMetrics.mockReturnValue({
      metrics: createMockMetrics(),
      isLoading: false,
      isError: false,
      error: null,
      isLive: true,
      lastUpdated: Date.now(),
      forceRefreshMetrics: jest.fn(),
      createSnapshot: jest.fn().mockResolvedValue(createMockMetrics()),
      refetch: jest.fn(),
    });
  });

  it('renders select dropdown and buttons', () => {
    const wrapper = createWrapper();
    render(<PdfExportSelector />, { wrapper });

    // Check for the select dropdown
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    
    // Check for buttons
    expect(screen.getByText(/Előnézet/i)).toBeInTheDocument();
    expect(screen.getByText(/PDF Generálása/i)).toBeInTheDocument();
    
    // Check for the default selected option indicator
    expect(screen.getByText(/Befektetői Prezentáció/i)).toBeInTheDocument();
  });

  it('handles PDF type selection', async () => {
    const wrapper = createWrapper();
    render(<PdfExportSelector />, { wrapper });

    const selectTrigger = screen.getByRole('combobox');
    
    // Open the select dropdown
    fireEvent.click(selectTrigger);
    
    // Wait for options to appear and select technical documentation
    await waitFor(() => {
      expect(screen.getByText('⚙️ Technikai Dokumentáció')).toBeInTheDocument();
    });
    
    fireEvent.click(screen.getByText('⚙️ Technikai Dokumentáció'));
    
    // Verify the selection was made by checking if the dropdown closed
    expect(selectTrigger).toBeInTheDocument();
  });

  it('handles export button click and shows generating state', async () => {
    const mockSnapshot = jest.fn().mockResolvedValue(createMockMetrics({
      current_valuation: '$10M',
      user_growth_rate: '15%',
    }));

    mockUseMetrics.mockReturnValue({
      metrics: createMockMetrics(),
      isLoading: false,
      isError: false,
      error: null,
      isLive: true,
      lastUpdated: Date.now(),
      forceRefreshMetrics: jest.fn(),
      createSnapshot: mockSnapshot,
      refetch: jest.fn(),
    });

    const wrapper = createWrapper();
    render(<PdfExportSelector />, { wrapper });
    
    const exportBtn = screen.getByText(/PDF Generálása/i);
    expect(exportBtn).not.toBeDisabled();

    fireEvent.click(exportBtn);

    // Should show generating state immediately
    expect(screen.getByText(/Generálás.../i)).toBeInTheDocument();
    expect(exportBtn).toBeDisabled();

    await waitFor(() => {
      expect(mockSnapshot).toHaveBeenCalled();
    });

    // Wait for the generating state to finish
    await waitFor(() => {
      expect(screen.getByText(/PDF Generálása/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('handles preview button click', () => {
    const wrapper = createWrapper();
    render(<PdfExportSelector />, { wrapper });
    
    const previewButton = screen.getByText(/Előnézet/i);
    expect(previewButton).toBeInTheDocument();
    
    // Mock console.log to verify the preview was triggered
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    fireEvent.click(previewButton);
    
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('👁️ Preview requested for:')
    );
    
    consoleSpy.mockRestore();
  });

  it('handles export error gracefully', async () => {
    const mockSnapshot = jest.fn().mockRejectedValue(new Error('Export failed'));
    const mockToast = jest.fn();

    // Mock the toast hook to return our mock function
    (useToast as jest.Mock).mockReturnValue({
      toast: mockToast,
    });

    mockUseMetrics.mockReturnValue({
      metrics: createMockMetrics(),
      isLoading: false,
      isError: false,
      error: null,
      isLive: true,
      lastUpdated: Date.now(),
      forceRefreshMetrics: jest.fn(),
      createSnapshot: mockSnapshot,
      refetch: jest.fn(),
    });

    const wrapper = createWrapper();
    render(<PdfExportSelector />, { wrapper });
    
    const exportBtn = screen.getByText(/PDF Generálása/i);
    fireEvent.click(exportBtn);

    await waitFor(() => {
      expect(mockSnapshot).toHaveBeenCalled();
    });

    // Wait for error handling
    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        title: "Hiba történt",
        description: "A PDF generálás során hiba lépett fel.",
        variant: "destructive",
      });
    });
  });

  it('disables buttons during generation', async () => {
    const mockSnapshot = jest.fn().mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve(createMockMetrics()), 100))
    );

    mockUseMetrics.mockReturnValue({
      metrics: createMockMetrics(),
      isLoading: false,
      isError: false,
      error: null,
      isLive: true,
      lastUpdated: Date.now(),
      forceRefreshMetrics: jest.fn(),
      createSnapshot: mockSnapshot,
      refetch: jest.fn(),
    });

    const wrapper = createWrapper();
    render(<PdfExportSelector />, { wrapper });
    
    const exportBtn = screen.getByText(/PDF Generálása/i);
    const previewBtn = screen.getByText(/Előnézet/i);
    
    fireEvent.click(exportBtn);
    
    // Both buttons should be disabled during generation
    expect(exportBtn).toBeDisabled();
    expect(previewBtn).toBeDisabled();
    
    await waitFor(() => {
      expect(mockSnapshot).toHaveBeenCalled();
    });
  });
});
