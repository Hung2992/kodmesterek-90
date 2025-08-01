
import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { GlobalChallenges } from '@/components/GlobalChallenges';
import { TeamMembers } from '@/components/TeamMembers';
import { WorldMap } from '@/components/WorldMap';
import { EncryptedMessages } from '@/components/EncryptedMessages';
import { TokenStatus } from '@/components/TokenStatus';
import { ActiveProjects } from '@/components/ActiveProjects';
import { BlockchainTransactions } from '@/components/BlockchainTransactions';
import { TeamExpertise } from '@/components/TeamExpertise';
import { ProcessSteps } from '@/components/ProcessSteps';
import { LicensePurchaseButton } from '@/components/license/LicensePurchaseButton';

const Index = () => {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto py-6 space-y-6">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-2xl font-bold">Vezérlőpult</h1>
              <LicensePurchaseButton />
            </div>
            
            <ActiveProjects />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <GlobalChallenges />
                
                <ProcessSteps />
                
                <TeamExpertise />
                
                <BlockchainTransactions />
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <WorldMap />
                  <TokenStatus />
                </div>
              </div>
              
              <div className="space-y-6">
                <TeamMembers />
                <EncryptedMessages />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
