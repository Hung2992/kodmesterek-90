import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Building2, Sparkles, Globe, Zap } from "lucide-react";
import { financialInstitutions, institutionsByType } from "@/data/financial-institutions-data";
import { FinancialInstitutionCard } from "./FinancialInstitutionCard";
import { QuantumIntegrationPanel } from "./QuantumIntegrationPanel";

export function HierarchyVisualizer() {
  const [activeTab, setActiveTab] = useState<'all' | 'legacy' | 'modern' | 'asian-giant' | 'fintech' | 'quantum'>('all');

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case 'legacy': return Building2;
      case 'modern': return Globe;
      case 'asian-giant': return Sparkles;
      case 'fintech': return Zap;
      case 'quantum': return Sparkles;
      default: return Building2;
    }
  };

  const getInstitutions = () => {
    switch (activeTab) {
      case 'legacy': return institutionsByType.legacy;
      case 'modern': return institutionsByType.modern;
      case 'asian-giant': return institutionsByType.asianGiant;
      case 'fintech': return institutionsByType.fintech;
      case 'all': return financialInstitutions;
      default: return financialInstitutions;
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold">Global Financial Hierarchy</h2>
          <Badge className="bg-purple-600">
            <Sparkles className="h-3 w-3 mr-1" />
            Quantum-Powered
          </Badge>
        </div>
        <p className="text-muted-foreground">
          Comprehensive integration of global financial institutions with Quantum2025Mind AI infrastructure
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="w-full">
        <TabsList className="grid grid-cols-6 mb-6">
          <TabsTrigger value="all" className="flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5" />
            All ({financialInstitutions.length})
          </TabsTrigger>
          <TabsTrigger value="legacy" className="flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5" />
            Legacy ({institutionsByType.legacy.length})
          </TabsTrigger>
          <TabsTrigger value="modern" className="flex items-center gap-1">
            <Globe className="h-3.5 w-3.5" />
            Modern ({institutionsByType.modern.length})
          </TabsTrigger>
          <TabsTrigger value="asian-giant" className="flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" />
            Asian ({institutionsByType.asianGiant.length})
          </TabsTrigger>
          <TabsTrigger value="fintech" className="flex items-center gap-1">
            <Zap className="h-3.5 w-3.5" />
            Fintech ({institutionsByType.fintech.length})
          </TabsTrigger>
          <TabsTrigger value="quantum" className="flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" />
            Quantum
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-0">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {getInstitutions().map((institution) => (
              <FinancialInstitutionCard key={institution.id} institution={institution} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="legacy" className="mt-0">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Legacy Financial Institutions (1400-1900)</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Historical banking institutions with centuries of financial expertise, now integrating quantum-powered analytics.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {getInstitutions().map((institution) => (
              <FinancialInstitutionCard key={institution.id} institution={institution} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="modern" className="mt-0">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Modern Global Banks (1900-2000)</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Contemporary banking giants with global reach and advanced digital infrastructure.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {getInstitutions().map((institution) => (
              <FinancialInstitutionCard key={institution.id} institution={institution} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="asian-giant" className="mt-0">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Asian Financial Giants</h3>
            <p className="text-sm text-muted-foreground mb-4">
              The world's largest banks by assets, driving global economic growth and innovation.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {getInstitutions().map((institution) => (
              <FinancialInstitutionCard key={institution.id} institution={institution} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="fintech" className="mt-0">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Fintech Revolution (2005-2020)</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Digital-first financial platforms reshaping the future of banking and payments.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {getInstitutions().map((institution) => (
              <FinancialInstitutionCard key={institution.id} institution={institution} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="quantum" className="mt-0">
          <QuantumIntegrationPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
