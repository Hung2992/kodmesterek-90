
// Performance monitoring utilities for Quantum2025Mind AI
// Real-time Core Web Vitals tracking and optimization

export interface PerformanceMetrics {
  lcp: number | null;
  fid: number | null;
  cls: number | null;
  ttfb: number | null;
  fcp: number | null;
}

export interface QuantumPerformanceConfig {
  enableRealTimeMonitoring: boolean;
  reportToConsole: boolean;
  criticalThresholds: {
    lcp: number;    // Largest Contentful Paint (ms)
    fid: number;    // First Input Delay (ms)
    cls: number;    // Cumulative Layout Shift
    ttfb: number;   // Time to First Byte (ms)
  };
}

// Default quantum-grade performance thresholds
const QUANTUM_THRESHOLDS: QuantumPerformanceConfig['criticalThresholds'] = {
  lcp: 2500,   // 2.5s for quantum dashboards
  fid: 100,    // 100ms for financial interfaces
  cls: 0.1,    // 0.1 for stability in security UIs
  ttfb: 600    // 600ms for server response
};

let performanceMetrics: PerformanceMetrics = {
  lcp: null,
  fid: null,
  cls: null,
  ttfb: null,
  fcp: null
};

// Initialize Core Web Vitals monitoring
export function initQuantumPerformanceMonitoring(config: Partial<QuantumPerformanceConfig> = {}) {
  const fullConfig: QuantumPerformanceConfig = {
    enableRealTimeMonitoring: true,
    reportToConsole: true,
    criticalThresholds: QUANTUM_THRESHOLDS,
    ...config
  };

  if (!fullConfig.enableRealTimeMonitoring) return;

  // Largest Contentful Paint (LCP)
  new PerformanceObserver((entryList) => {
    for (const entry of entryList.getEntries()) {
      performanceMetrics.lcp = entry.startTime;
      
      if (fullConfig.reportToConsole) {
        const status = entry.startTime <= fullConfig.criticalThresholds.lcp ? '✅' : '⚠️';
        console.log(`${status} LCP: ${entry.startTime.toFixed(0)}ms (Quantum threshold: ${fullConfig.criticalThresholds.lcp}ms)`);
      }
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });

  // First Input Delay (FID)
  new PerformanceObserver((entryList) => {
    for (const entry of entryList.getEntries()) {
      performanceMetrics.fid = (entry as any).processingStart - entry.startTime;
      
      if (fullConfig.reportToConsole) {
        const delay = (entry as any).processingStart - entry.startTime;
        const status = delay <= fullConfig.criticalThresholds.fid ? '✅' : '⚠️';
        console.log(`${status} FID: ${delay.toFixed(0)}ms (Quantum threshold: ${fullConfig.criticalThresholds.fid}ms)`);
      }
    }
  }).observe({ type: 'first-input', buffered: true });

  // Cumulative Layout Shift (CLS)
  let clsValue = 0;
  new PerformanceObserver((entryList) => {
    for (const entry of entryList.getEntries()) {
      if (!(entry as any).hadRecentInput) {
        clsValue += (entry as any).value;
        performanceMetrics.cls = clsValue;
        
        if (fullConfig.reportToConsole) {
          const status = clsValue <= fullConfig.criticalThresholds.cls ? '✅' : '⚠️';
          console.log(`${status} CLS: ${clsValue.toFixed(3)} (Quantum threshold: ${fullConfig.criticalThresholds.cls})`);
        }
      }
    }
  }).observe({ type: 'layout-shift', buffered: true });

  // First Contentful Paint (FCP)
  new PerformanceObserver((entryList) => {
    for (const entry of entryList.getEntries()) {
      if (entry.name === 'first-contentful-paint') {
        performanceMetrics.fcp = entry.startTime;
        
        if (fullConfig.reportToConsole) {
          console.log(`📊 FCP: ${entry.startTime.toFixed(0)}ms`);
        }
      }
    }
  }).observe({ type: 'paint', buffered: true });

  // Time to First Byte (TTFB)
  new PerformanceObserver((entryList) => {
    for (const entry of entryList.getEntries()) {
      if (entry.entryType === 'navigation') {
        const navEntry = entry as PerformanceNavigationTiming;
        performanceMetrics.ttfb = navEntry.responseStart - navEntry.requestStart;
        
        if (fullConfig.reportToConsole) {
          const ttfb = navEntry.responseStart - navEntry.requestStart;
          const status = ttfb <= fullConfig.criticalThresholds.ttfb ? '✅' : '⚠️';
          console.log(`${status} TTFB: ${ttfb.toFixed(0)}ms (Quantum threshold: ${fullConfig.criticalThresholds.ttfb}ms)`);
        }
      }
    }
  }).observe({ type: 'navigation', buffered: true });

  // Performance summary for quantum systems
  if (fullConfig.reportToConsole) {
    setTimeout(() => {
      console.log('🔬 Quantum Performance Summary:');
      console.log('  ├─ Critical for real-time security dashboards');
      console.log('  ├─ Essential for financial partner trust');
      console.log('  ├─ Required for investor demo credibility');
      console.log('  └─ Optimized for quantum-scale operations');
    }, 3000);
  }
}

// Get current performance metrics
export function getPerformanceMetrics(): PerformanceMetrics {
  return { ...performanceMetrics };
}

// Report performance to console (useful for debugging)
export function reportQuantumPerformance(): void {
  const metrics = getPerformanceMetrics();
  
  console.group('🚀 Quantum Performance Report');
  console.log('📊 Core Web Vitals:');
  console.log(`  LCP: ${metrics.lcp?.toFixed(0) || 'N/A'}ms`);
  console.log(`  FID: ${metrics.fid?.toFixed(0) || 'N/A'}ms`);
  console.log(`  CLS: ${metrics.cls?.toFixed(3) || 'N/A'}`);
  console.log(`  TTFB: ${metrics.ttfb?.toFixed(0) || 'N/A'}ms`);
  console.log(`  FCP: ${metrics.fcp?.toFixed(0) || 'N/A'}ms`);
  console.log('');
  console.log('🎯 Quantum Standards:');
  console.log('  ├─ LCP < 2.5s (Security dashboard responsiveness)');
  console.log('  ├─ FID < 100ms (Financial interface interactions)');
  console.log('  ├─ CLS < 0.1 (UI stability for critical operations)');
  console.log('  └─ TTFB < 600ms (Server response optimization)');
  console.groupEnd();
}

// Performance optimization hints for developers
export function getQuantumOptimizationHints(): string[] {
  const metrics = getPerformanceMetrics();
  const hints: string[] = [];
  
  if (metrics.lcp && metrics.lcp > QUANTUM_THRESHOLDS.lcp) {
    hints.push('🔧 LCP Optimization: Consider lazy loading images, optimizing server response times, or reducing render-blocking resources');
  }
  
  if (metrics.fid && metrics.fid > QUANTUM_THRESHOLDS.fid) {
    hints.push('⚡ FID Optimization: Break up long tasks, use web workers for heavy computations, or defer non-critical JavaScript');
  }
  
  if (metrics.cls && metrics.cls > QUANTUM_THRESHOLDS.cls) {
    hints.push('🎯 CLS Optimization: Set size attributes on images/videos, avoid inserting content above existing content, or use transform animations');
  }
  
  if (metrics.ttfb && metrics.ttfb > QUANTUM_THRESHOLDS.ttfb) {
    hints.push('🚀 TTFB Optimization: Optimize server response times, use CDN, or implement server-side caching');
  }
  
  return hints;
}
