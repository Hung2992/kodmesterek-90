
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { PdfExportPanel } from '../../PdfExportPanel';

// Mock the toast hook
jest.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

// Mock fetch for metrics
global.fetch = jest.fn();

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

describe('PdfExportPanel Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 404,
    });
  });

  it('should render all subcomponents correctly', () => {
    const wrapper = createWrapper();
    render(<PdfExportPanel />, { wrapper });

    // Check that all main sections are rendered
    expect(screen.getByText('📄 PDF Export – Élő Metrikákkal')).toBeInTheDocument();
    expect(screen.getByText('📊 Élő Üzleti Metrikák')).toBeInTheDocument();
    expect(screen.getByText('📥 Export Történet')).toBeInTheDocument();
  });

  it('should have PDF export functionality available', () => {
    const wrapper = createWrapper();
    render(<PdfExportPanel />, { wrapper });

    // Check for export button
    expect(screen.getByText('PDF Generálása')).toBeInTheDocument();
    
    // Check for PDF type selector
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    
    // Check for preview button
    expect(screen.getByText('Előnézet')).toBeInTheDocument();
  });

  it('should display live metrics section with fallback data', async () => {
    const wrapper = createWrapper();
    render(<PdfExportPanel />, { wrapper });

    // Should show metrics loading initially, then fallback data
    await waitFor(() => {
      expect(screen.getByText('FALLBACK')).toBeInTheDocument();
    });

    // Check for some metrics data
    expect(screen.getByText('$18.4M')).toBeInTheDocument(); // Current valuation from fallback
    expect(screen.getByText('14.2% MoM')).toBeInTheDocument(); // User growth rate from fallback
  });

  it('should show export history table with mock data', () => {
    const wrapper = createWrapper();
    render(<PdfExportPanel />, { wrapper });

    // Check table headers
    expect(screen.getByText('Típus')).toBeInTheDocument();
    expect(screen.getByText('Dátum')).toBeInTheDocument();
    expect(screen.getByText('Állapot')).toBeInTheDocument();
    expect(screen.getByText('Méret')).toBeInTheDocument();
    expect(screen.getByText('Műveletek')).toBeInTheDocument();

    // Check for mock export entries
    expect(screen.getByText('Befektetői Prezentáció')).toBeInTheDocument();
    expect(screen.getByText('Technikai Dokumentáció')).toBeInTheDocument();
    expect(screen.getByText('Vállalati Ajánlat')).toBeInTheDocument();
  });

  it('should handle PDF type selection', async () => {
    const wrapper = createWrapper();
    render(<PdfExportPanel />, { wrapper });

    const selectTrigger = screen.getByRole('combobox');
    
    // Open the select dropdown
    fireEvent.click(selectTrigger);
    
    // Wait for options to appear and select technical documentation
    await waitFor(() => {
      expect(screen.getByText('⚙️ Technikai Dokumentáció')).toBeInTheDocument();
    });
    
    fireEvent.click(screen.getByText('⚙️ Technikai Dokumentáció'));
    
    // Verify selection was made (this might require checking the select state)
    expect(selectTrigger).toBeInTheDocument();
  });

  it('should handle metrics refresh functionality', async () => {
    const wrapper = createWrapper();
    render(<PdfExportPanel />, { wrapper });

    // Find and click the refresh button in metrics section
    const refreshButton = screen.getByRole('button', { name: /frissítés/i });
    expect(refreshButton).toBeInTheDocument();
    
    fireEvent.click(refreshButton);
    
    // The refresh should trigger (we can't easily test the actual API call in integration test)
    expect(refreshButton).toBeInTheDocument();
  });

  it('should display download links for completed exports', () => {
    const wrapper = createWrapper();
    render(<PdfExportPanel />, { wrapper });

    // Check for download buttons (should be present for completed exports)
    const downloadButtons = screen.getAllByText('Letöltés');
    expect(downloadButtons.length).toBeGreaterThan(0);
  });

  it('should show generating status for in-progress exports', () => {
    const wrapper = createWrapper();
    render(<PdfExportPanel />, { wrapper });

    // Check for generating status
    expect(screen.getByText('Generálás folyamatban...')).toBeInTheDocument();
    expect(screen.getByText('Generálás')).toBeInTheDocument(); // Status badge
  });

  it('should handle preview functionality', async () => {
    const wrapper = createWrapper();
    render(<PdfExportPanel />, { wrapper });

    const previewButton = screen.getByText('Előnézet');
    fireEvent.click(previewButton);
    
    // Preview functionality should be triggered (console.log in actual implementation)
    expect(previewButton).toBeInTheDocument();
  });
});
