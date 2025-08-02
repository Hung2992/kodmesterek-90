
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import App from './App.tsx'
import './index.css'
import { initQuantumPerformanceMonitoring } from './utils/performance'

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
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);
