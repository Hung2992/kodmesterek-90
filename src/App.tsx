import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminRoute from '@/components/AdminRoute';
import Index from '@/pages/Index';
import Auth from '@/pages/Auth';
import LicensingModel from '@/pages/LicensingModel';
import ShadowLayerWhitepaper from '@/pages/ShadowLayerWhitepaper';
import QuantumHustle from '@/pages/QuantumHustle';
import QuantumMVP from '@/pages/QuantumMVP';
import StyleGuide from '@/pages/StyleGuide';
import DevelopmentManifesto from '@/pages/DevelopmentManifesto';
import AdminDashboard from '@/pages/AdminDashboard';
import NotFound from '@/pages/NotFound';
import { LicenseSuccess } from '@/pages/LicenseSuccess';
import { LicenseCanceled } from '@/pages/LicenseCanceled';
import LicensePurchasePage from '@/pages/LicensePurchasePage';
import SubscriptionPage from '@/pages/SubscriptionPage';
import PricingPage from '@/pages/PricingPage';
import AccountPage from '@/pages/AccountPage';
import QuantumFinancialHierarchy from '@/pages/QuantumFinancialHierarchy';
import Web3Pricing from '@/pages/Web3Pricing';
import TermsOfService from '@/pages/TermsOfService';
import PrivacyPolicy from '@/pages/PrivacyPolicy';
import Marketplace from '@/pages/Marketplace';
import WorkspacePage from '@/pages/WorkspacePage';
import CompanyOnboarding from '@/pages/CompanyOnboarding';
import AboutPlatform from '@/pages/AboutPlatform';
import MyFinancePage from '@/pages/MyFinancePage';
import { ThemeProvider } from '@/styles/theme/ThemeProvider';
import { SpeedInsights } from '@vercel/speed-insights/react';

// Apply the theme provider to the entire application
function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/licensing-model" element={
          <ProtectedRoute>
            <LicensingModel />
          </ProtectedRoute>
        } />
        <Route path="/shadow-layer-whitepaper" element={
          <ProtectedRoute>
            <ShadowLayerWhitepaper />
          </ProtectedRoute>
        } />
        <Route path="/quantum-hustle" element={
          <ProtectedRoute>
            <QuantumHustle />
          </ProtectedRoute>
        } />
        <Route path="/quantum-mvp" element={
          <ProtectedRoute>
            <QuantumMVP />
          </ProtectedRoute>
        } />
        <Route path="/style-guide" element={<StyleGuide />} />
        <Route path="/development-manifesto" element={<DevelopmentManifesto />} />
        {/* Admin route with proper role verification */}
        <Route path="/admin" element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } />
        <Route path="/license-purchase" element={
          <ProtectedRoute>
            <LicensePurchasePage />
          </ProtectedRoute>
        } />
        <Route path="/subscription" element={
          <ProtectedRoute>
            <SubscriptionPage />
          </ProtectedRoute>
        } />
        <Route path="/account" element={
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        } />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/web3-pricing" element={<Web3Pricing />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/workspace" element={
          <ProtectedRoute>
            <WorkspacePage />
          </ProtectedRoute>
        } />
        <Route path="/quantum-financial-hierarchy" element={
          <ProtectedRoute>
            <QuantumFinancialHierarchy />
          </ProtectedRoute>
        } />
        <Route path="/company/onboarding" element={
          <ProtectedRoute>
            <CompanyOnboarding />
          </ProtectedRoute>
        } />
        <Route path="/about-platform" element={<AboutPlatform />} />
        <Route path="/my-finance" element={
          <ProtectedRoute>
            <MyFinancePage />
          </ProtectedRoute>
        } />
        <Route path="/license-success" element={<LicenseSuccess />} />
        <Route path="/license-canceled" element={<LicenseCanceled />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster />
      <SpeedInsights />
    </ThemeProvider>
  );
}

export default App;
