
import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LicenseBlueprint } from '@/components/licensing/blueprint/LicenseBlueprint';
import { LicenseTypes } from '@/components/licensing/LicenseTypes';
import { TechnicalProtection } from '@/components/licensing/TechnicalProtection';
import { BusinessModel } from '@/components/licensing/BusinessModel';
import { LicensingStructure } from '@/components/licensing/LicensingStructure';
import { SecurityLayer } from '@/components/licensing/SecurityLayer';
import { FutureStrategy } from '@/components/licensing/FutureStrategy';
import { EconomicMap } from '@/components/licensing/EconomicMap';
import { SocialImpact } from '@/components/licensing/SocialImpact';
import { LicenseAgreement } from '@/components/licensing/LicenseAgreement';

const LicensingModel = () => {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto py-6 space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Licensing Model Blueprint</h1>
              <Badge className="bg-nexus-primary text-white">Lovable AI & Quantum2025Mind</Badge>
            </div>
            
            <LicenseBlueprint />
            <Separator className="my-6" />
            
            <LicenseAgreement />
            <Separator className="my-6" />
            
            <LicenseTypes />
            <Separator className="my-6" />
            
            <TechnicalProtection />
            <Separator className="my-6" />
            
            <SecurityLayer />
            <Separator className="my-6" />
            
            <FutureStrategy />
            <Separator className="my-6" />
            
            <EconomicMap />
            <Separator className="my-6" />
            
            <BusinessModel />
            <Separator className="my-6" />
            
            <SocialImpact />
          </div>
        </main>
      </div>
    </div>
  );
};

export default LicensingModel;
