
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from "@/components/ui/toaster";
import Index from './pages/Index';
import LicensingModel from './pages/LicensingModel';
import NotFound from './pages/NotFound';
import QuantumHustle from './pages/QuantumHustle';
import QuantumMVP from './pages/QuantumMVP';
import ShadowLayerWhitepaper from './pages/ShadowLayerWhitepaper';
import { ThemeProvider } from './styles/theme/ThemeProvider';

const App = () => {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/licensing" element={<LicensingModel />} />
          <Route path="/quantum-hustle" element={<QuantumHustle />} />
          <Route path="/quantum-mvp" element={<QuantumMVP />} />
          <Route path="/shadow-layer-whitepaper" element={<ShadowLayerWhitepaper />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </Router>
    </ThemeProvider>
  );
};

export default App;
