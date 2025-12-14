
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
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
import { WalletBalanceCard } from '@/components/web3/WalletBalanceCard';

const Index = () => {
  const { user } = useAuth();

  // If not logged in, show landing page
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Quantum Platform
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Lépj be a jövő technológiájába. Fedezd fel a kvantum biztonság, a mesterséges intelligencia és a blockchain világát.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <Link to="/auth">
                  Bejelentkezés
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/auth">
                  Regisztráció
                </Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-4xl mx-auto">
              <div className="text-center p-6 rounded-lg bg-card border">
                <h3 className="text-lg font-semibold mb-2">Kvantum Biztonság</h3>
                <p className="text-muted-foreground">
                  Következő generációs titkosítás és adatvédelem
                </p>
              </div>
              <div className="text-center p-6 rounded-lg bg-card border">
                <h3 className="text-lg font-semibold mb-2">AI Integráció</h3>
                <p className="text-muted-foreground">
                  Intelligens automatizáció és prediktív analitika
                </p>
              </div>
              <div className="text-center p-6 rounded-lg bg-card border">
                <h3 className="text-lg font-semibold mb-2">Blockchain</h3>
                <p className="text-muted-foreground">
                  Decentralizált megoldások és smart contractok
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If logged in, show dashboard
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
                <WalletBalanceCard />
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
