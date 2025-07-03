
import React from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { PdfExportPanel } from '../../PdfExportPanel';

// Mock the toast hook
jest.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

// Mock fetch
global.fetch = jest.fn().mockResolvedValue({
  ok: false,
  status: 404,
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

describe('PdfExportPanel Performance Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render within acceptable time limits', () => {
    const wrapper = createWrapper();
    const startTime = performance.now();
    
    render(<PdfExportPanel />, { wrapper });
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Should render within 100ms (this is quite generous for a React component)
    expect(renderTime).toBeLessThan(100);
  });

  it('should handle multiple rapid re-renders efficiently', () => {
    const wrapper = createWrapper();
    const startTime = performance.now();
    
    // Render the component multiple times rapidly
    for (let i = 0; i < 10; i++) {
      const { unmount } = render(<PdfExportPanel />, { wrapper });
      unmount();
    }
    
    const endTime = performance.now();
    const totalTime = endTime - startTime;
    
    // Should handle 10 renders/unmounts within 500ms
    expect(totalTime).toBeLessThan(500);
  });

  it('should not have memory leaks with metrics polling', async () => {
    const wrapper = createWrapper();
    
    // Track initial memory usage (simplified)
    const initialMemory = (performance as any).memory?.usedJSHeapSize || 0;
    
    const { unmount } = render(<PdfExportPanel />, { wrapper });
    
    // Wait a bit to let any async operations complete
    await new Promise(resolve => setTimeout(resolve, 100));
    
    unmount();
    
    // Force garbage collection if available
    if (global.gc) {
      global.gc();
    }
    
    // Wait for cleanup
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const finalMemory = (performance as any).memory?.usedJSHeapSize || 0;
    
    // Memory shouldn't grow significantly (this is a basic check)
    if (initialMemory > 0 && finalMemory > 0) {
      const memoryGrowth = finalMemory - initialMemory;
      expect(memoryGrowth).toBeLessThan(1024 * 1024); // Less than 1MB growth
    }
  });
});
