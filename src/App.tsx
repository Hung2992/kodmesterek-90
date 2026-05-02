import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/styles/theme/ThemeProvider';
import { Skeleton } from '@/components/ui/skeleton';

// Eager load: only the auth guard components (tiny)
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminRoute from '@/components/AdminRoute';

// Lazy load ALL page components for code-splitting
const Index = lazy(() => import('@/pages/Index'));
const Auth = lazy(() => import('@/pages/Auth'));
const LicensingModel = lazy(() => import('@/pages/LicensingModel'));
const ShadowLayerWhitepaper = lazy(() => import('@/pages/ShadowLayerWhitepaper'));
const QuantumHustle = lazy(() => import('@/pages/QuantumHustle'));
const QuantumMVP = lazy(() => import('@/pages/QuantumMVP'));
const StyleGuide = lazy(() => import('@/pages/StyleGuide'));
const DevelopmentManifesto = lazy(() => import('@/pages/DevelopmentManifesto'));
const AdminDashboard = lazy(() => import('@/pages/AdminDashboard'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const LicensePurchasePage = lazy(() => import('@/pages/LicensePurchasePage'));
const SubscriptionPage = lazy(() => import('@/pages/SubscriptionPage'));
const PricingPage = lazy(() => import('@/pages/PricingPage'));
const AccountPage = lazy(() => import('@/pages/AccountPage'));
const QuantumFinancialHierarchy = lazy(() => import('@/pages/QuantumFinancialHierarchy'));
const Web3Pricing = lazy(() => import('@/pages/Web3Pricing'));
const TermsOfService = lazy(() => import('@/pages/TermsOfService'));
const PrivacyPolicy = lazy(() => import('@/pages/PrivacyPolicy'));
const Marketplace = lazy(() => import('@/pages/Marketplace'));
const WorkspacePage = lazy(() => import('@/pages/WorkspacePage'));
const CompanyOnboarding = lazy(() => import('@/pages/CompanyOnboarding'));
const AboutPlatform = lazy(() => import('@/pages/AboutPlatform'));
const MyFinancePage = lazy(() => import('@/pages/MyFinancePage'));
const PaymentPage = lazy(() => import('@/pages/PaymentPage'));
const PersonalCenterPage = lazy(() => import('@/pages/PersonalCenterPage'));
const BuyOfferPage = lazy(() => import('@/pages/BuyOfferPage'));

// Named exports need wrapper
const LicenseSuccess = lazy(() => import('@/pages/LicenseSuccess').then(m => ({ default: m.LicenseSuccess })));
const LicenseCanceled = lazy(() => import('@/pages/LicenseCanceled').then(m => ({ default: m.LicenseCanceled })));

// Global loading fallback
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="space-y-4 w-full max-w-md p-8">
        <Skeleton className="h-8 w-3/4 mx-auto" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-32 w-full rounded-lg" />
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/buy/:offerId" element={<BuyOfferPage />} />
          <Route path="/personal" element={
            <ProtectedRoute><PersonalCenterPage /></ProtectedRoute>
          } />
          <Route path="/payment-success" element={<div className="min-h-screen grid place-items-center text-center p-4"><div><h1 className="text-3xl font-bold mb-2">✅ Sikeres fizetés!</h1><p className="text-muted-foreground">Köszönjük a vásárlást.</p></div></div>} />
          <Route path="/payment-canceled" element={<div className="min-h-screen grid place-items-center text-center p-4"><div><h1 className="text-3xl font-bold mb-2">Fizetés megszakítva</h1></div></div>} />
          <Route path="/licensing-model" element={
            <ProtectedRoute><LicensingModel /></ProtectedRoute>
          } />
          <Route path="/shadow-layer-whitepaper" element={
            <ProtectedRoute><ShadowLayerWhitepaper /></ProtectedRoute>
          } />
          <Route path="/quantum-hustle" element={
            <ProtectedRoute><QuantumHustle /></ProtectedRoute>
          } />
          <Route path="/quantum-mvp" element={
            <ProtectedRoute><QuantumMVP /></ProtectedRoute>
          } />
          <Route path="/style-guide" element={<StyleGuide />} />
          <Route path="/development-manifesto" element={<DevelopmentManifesto />} />
          <Route path="/admin" element={
            <AdminRoute><AdminDashboard /></AdminRoute>
          } />
          <Route path="/license-purchase" element={
            <ProtectedRoute><LicensePurchasePage /></ProtectedRoute>
          } />
          <Route path="/subscription" element={
            <ProtectedRoute><SubscriptionPage /></ProtectedRoute>
          } />
          <Route path="/account" element={
            <ProtectedRoute><AccountPage /></ProtectedRoute>
          } />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/web3-pricing" element={<Web3Pricing />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/workspace" element={
            <ProtectedRoute><WorkspacePage /></ProtectedRoute>
          } />
          <Route path="/quantum-financial-hierarchy" element={
            <ProtectedRoute><QuantumFinancialHierarchy /></ProtectedRoute>
          } />
          <Route path="/company/onboarding" element={
            <ProtectedRoute><CompanyOnboarding /></ProtectedRoute>
          } />
          <Route path="/about-platform" element={<AboutPlatform />} />
          <Route path="/my-finance" element={
            <ProtectedRoute><MyFinancePage /></ProtectedRoute>
          } />
          <Route path="/payment" element={
            <ProtectedRoute><PaymentPage /></ProtectedRoute>
          } />
          <Route path="/license-success" element={<LicenseSuccess />} />
          <Route path="/license-canceled" element={<LicenseCanceled />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Toaster />
    </ThemeProvider>
  );
}

export default App;
