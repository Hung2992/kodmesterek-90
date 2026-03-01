import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider } from './contexts/AuthContext'
import { Web3Provider } from './contexts/Web3Context'
import App from './App.tsx'
import './index.css'
import { initQuantumPerformanceMonitoring } from './utils/performance'
import { initializeOpenTelemetry } from './otel-init'

// Initialize OpenTelemetry for distributed tracing
initializeOpenTelemetry();

// Initialize quantum-grade performance monitoring
initQuantumPerformanceMonitoring({
  enableRealTimeMonitoring: true,
  reportToConsole: process.env.NODE_ENV === 'development',
  criticalThresholds: {
    lcp: 2500,  // Quantum dashboard requirement
    fid: 100,   // Financial interface requirement
    cls: 0.1,   // Security UI stability requirement
    ttfb: 600   // Server response optimization
  }
});

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <BrowserRouter>
      <AuthProvider>
        <Web3Provider>
          <App />
        </Web3Provider>
      </AuthProvider>
    </BrowserRouter>
  </HelmetProvider>
);
