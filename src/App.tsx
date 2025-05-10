
import { Routes, Route } from 'react-router-dom';
import Index from '@/pages/Index';
import LicensingModel from '@/pages/LicensingModel';
import ShadowLayerWhitepaper from '@/pages/ShadowLayerWhitepaper';
import QuantumHustle from '@/pages/QuantumHustle';
import QuantumMVP from '@/pages/QuantumMVP';
import StyleGuide from '@/pages/StyleGuide';
import DevelopmentManifesto from '@/pages/DevelopmentManifesto'; // Add this import
import NotFound from '@/pages/NotFound';
import { ThemeProvider } from '@/styles/theme/ThemeProvider';

// Apply the theme provider to the entire application
function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/licensing-model" element={<LicensingModel />} />
        <Route path="/shadow-layer-whitepaper" element={<ShadowLayerWhitepaper />} />
        <Route path="/quantum-hustle" element={<QuantumHustle />} />
        <Route path="/quantum-mvp" element={<QuantumMVP />} />
        <Route path="/style-guide" element={<StyleGuide />} />
        <Route path="/development-manifesto" element={<DevelopmentManifesto />} /> {/* Add new route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
