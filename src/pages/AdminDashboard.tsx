import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Navbar } from '@/components/Navbar';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminOverview } from '@/components/admin/AdminOverview';
import { UsersManagement } from '@/components/admin/users/UsersManagement';
import { FinancialTransactions } from '@/components/admin/FinancialTransactions';
import { ContractManagement } from '@/components/admin/ContractManagement';
import { AdminSettings } from '@/components/admin/AdminSettings';
import { FinancialDashboard } from '@/components/admin/finance/FinancialDashboard';
import { KvantomZooFinance } from '@/components/admin/finance/KvantomZooFinance';
import { PdfExportPanel } from '@/components/admin/pdf-export';
import { LicenseAdminPanel } from '@/components/license-admin/LicenseAdminPanel';
import { SubscribersManagement, PaymentsManagement } from '@/components/admin/subscriptions';
import { WalletBalanceCard } from '@/components/web3/WalletBalanceCard';
import { AIGovernancePanel, SecurityDashboard, QuantumAnalytics } from '@/components/admin/quantum';
import { FinancialAIOSDashboard } from '@/components/admin/financial-ai/FinancialAIOSDashboard';
import { CompanySettingsPanel, CompanySetupWizard, AIDashboard } from '@/components/admin/company';
import { RoleManagementPanel } from '@/components/admin/roles';
import { ApiUsageDashboard } from '@/components/admin/api-usage';
import { OwnerRevenueDashboard } from '@/components/admin/OwnerRevenueDashboard';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

/**
 * AdminDashboard - Enterprise Admin Panel
 * Kvantom szoftver teljes adminisztrációs felülete:
 * - AI Governance (model management, approvals, audit)
 * - Security Dashboard (threats, compliance, incidents)
 * - Quantum Analytics (predictions, risk scoring, anomaly detection)
 * - Plus minden meglévő modul
 */
const AdminDashboard = () => {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50">
          <div className="container mx-auto py-6 space-y-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-1">Kvantom Admin Panel</h1>
                <p className="text-muted-foreground">Enterprise rendszeradminisztráció és felügyelet</p>
              </div>
              <div className="w-80">
                <WalletBalanceCard compact />
              </div>
            </div>
            
            <Tabs defaultValue="overview" className="space-y-6">
              <ScrollArea className="w-full whitespace-nowrap">
                <TabsList className="inline-flex w-max">
                <TabsTrigger value="overview">Áttekintés</TabsTrigger>
                  <TabsTrigger value="company" className="text-indigo-700">🏢 Céges adatok</TabsTrigger>
                  <TabsTrigger value="company-wizard" className="text-emerald-700">🚀 Cég létrehozás</TabsTrigger>
                  <TabsTrigger value="ai-dashboard" className="text-pink-700">🤖 AI Dashboard</TabsTrigger>
                  <TabsTrigger value="ai-governance" className="text-purple-700">🧠 AI Governance</TabsTrigger>
                  <TabsTrigger value="security" className="text-red-700">🛡️ Security</TabsTrigger>
                  <TabsTrigger value="quantum-analytics" className="text-blue-700">📊 Analytics</TabsTrigger>
                  <TabsTrigger value="financial-ai-os" className="text-violet-700">🧬 Financial AI OS</TabsTrigger>
                  <TabsTrigger value="kvantom-zoo">Kvantom-Zoo</TabsTrigger>
                  <TabsTrigger value="users">Felhasználók</TabsTrigger>
                  <TabsTrigger value="roles" className="text-amber-700">🔐 Szerepkörök</TabsTrigger>
                  <TabsTrigger value="subscribers">Előfizetők</TabsTrigger>
                  <TabsTrigger value="payments">Fizetések</TabsTrigger>
                  <TabsTrigger value="license">Licencek</TabsTrigger>
                  <TabsTrigger value="finance">Pénzügyek</TabsTrigger>
                  <TabsTrigger value="pdf">PDF Export</TabsTrigger>
                  <TabsTrigger value="contracts">Szerződések</TabsTrigger>
                  <TabsTrigger value="api-usage" className="text-cyan-700">📊 API Usage</TabsTrigger>
                  <TabsTrigger value="owner-revenue" className="text-emerald-700">💰 Bevétel</TabsTrigger>
                  <TabsTrigger value="settings">Beállítások</TabsTrigger>
                </TabsList>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
              
              <TabsContent value="overview" className="space-y-6">
                <AdminOverview />
              </TabsContent>

              <TabsContent value="company" className="space-y-6">
                <CompanySettingsPanel />
              </TabsContent>

              <TabsContent value="company-wizard" className="space-y-6">
                <CompanySetupWizard 
                  onComplete={(data) => console.log('Company created:', data)}
                  onCancel={() => console.log('Cancelled')}
                />
              </TabsContent>

              <TabsContent value="ai-dashboard" className="space-y-6">
                <AIDashboard />
              </TabsContent>

              <TabsContent value="ai-governance" className="space-y-6">
                <AIGovernancePanel />
              </TabsContent>

              <TabsContent value="security" className="space-y-6">
                <SecurityDashboard />
              </TabsContent>

              <TabsContent value="quantum-analytics" className="space-y-6">
                <QuantumAnalytics />
              </TabsContent>

              <TabsContent value="financial-ai-os" className="space-y-6">
                <FinancialAIOSDashboard />
              </TabsContent>

              <TabsContent value="kvantom-zoo" className="space-y-6">
                <KvantomZooFinance />
              </TabsContent>
              
              <TabsContent value="users" className="space-y-6">
                <UsersManagement />
              </TabsContent>

              <TabsContent value="roles" className="space-y-6">
                <RoleManagementPanel />
              </TabsContent>

              <TabsContent value="subscribers" className="space-y-6">
                <SubscribersManagement />
              </TabsContent>

              <TabsContent value="payments" className="space-y-6">
                <PaymentsManagement />
              </TabsContent>

              <TabsContent value="license" className="space-y-6">
                <LicenseAdminPanel />
              </TabsContent>
              
              <TabsContent value="finance" className="space-y-6">
                <FinancialDashboard />
              </TabsContent>

              <TabsContent value="pdf" className="space-y-6">
                <PdfExportPanel />
              </TabsContent>
              
              <TabsContent value="contracts" className="space-y-6">
                <ContractManagement />
              </TabsContent>
              
              <TabsContent value="api-usage" className="space-y-6">
                <ApiUsageDashboard />
              </TabsContent>

              <TabsContent value="owner-revenue" className="space-y-6">
                <OwnerRevenueDashboard />
              </TabsContent>

              <TabsContent value="settings" className="space-y-6">
                <AdminSettings />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
