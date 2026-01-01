import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import Footer from '@/components/layout/Footer';
import WalletButton from '@/components/web3/WalletButton';
import { MarketplaceGrid, ListNFTForm, CreateTradeForm } from '@/components/marketplace';
import { useWeb3 } from '@/contexts/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ACTIVE_CHAIN, QCX_TOKEN } from '@/lib/web3/config';
import { isMarketplaceDeployed, MARKETPLACE_ADDRESS } from '@/lib/web3/marketplace';
import { 
  Store, 
  Tag, 
  ArrowLeftRight, 
  Shield, 
  Coins, 
  Percent,
  AlertTriangle,
  ExternalLink,
  FileText
} from 'lucide-react';

const Marketplace: React.FC = () => {
  const { isConnected, address } = useWeb3();
  const [activeTab, setActiveTab] = useState('browse');

  const deployed = isMarketplaceDeployed();

  return (
    <>
      <Navbar />
      
      <main className="min-h-screen bg-background pt-20">
        <div className="container mx-auto px-4 py-12">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">
              <Store className="h-3 w-3 mr-1" />
              NFT Marketplace
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              NFT Marketplace
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Vásárolj, adj el és cserélj NFT-ket a 
              <span className="text-primary font-semibold"> {ACTIVE_CHAIN.name}</span> hálózaton
            </p>
            
            <div className="flex justify-center mb-8">
              <WalletButton />
            </div>

            {isConnected && (
              <p className="text-sm text-muted-foreground">
                Csatlakozva: <span className="font-mono">{address?.slice(0, 10)}...</span>
              </p>
            )}
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-4 gap-4 mb-12">
            <Card className="text-center">
              <CardHeader className="pb-2">
                <Shield className="h-8 w-8 mx-auto text-primary" />
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold">Non-Custodial</h3>
                <p className="text-xs text-muted-foreground">
                  Teljes kontroll az eszközeid felett
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader className="pb-2">
                <Coins className="h-8 w-8 mx-auto text-primary" />
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold">QCX Token-gated</h3>
                <p className="text-xs text-muted-foreground">
                  Exkluzív hozzáférés QCX holdernek
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader className="pb-2">
                <Percent className="h-8 w-8 mx-auto text-primary" />
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold">2.5% Platform Fee</h3>
                <p className="text-xs text-muted-foreground">
                  Alacsony díjak, royalty támogatás
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader className="pb-2">
                <ArrowLeftRight className="h-8 w-8 mx-auto text-primary" />
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold">P2P Trading</h3>
                <p className="text-xs text-muted-foreground">
                  NFT-NFT és NFT-Token csere
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
              <TabsTrigger value="browse" className="flex items-center gap-2">
                <Store className="h-4 w-4" />
                Böngészés
              </TabsTrigger>
              <TabsTrigger value="list" className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Listázás
              </TabsTrigger>
              <TabsTrigger value="trade" className="flex items-center gap-2">
                <ArrowLeftRight className="h-4 w-4" />
                Trade
              </TabsTrigger>
            </TabsList>

            <TabsContent value="browse">
              <MarketplaceGrid />
            </TabsContent>

            <TabsContent value="list">
              <div className="max-w-lg mx-auto">
                <ListNFTForm onSuccess={() => setActiveTab('browse')} />
              </div>
            </TabsContent>

            <TabsContent value="trade">
              <div className="max-w-lg mx-auto">
                <CreateTradeForm onSuccess={() => setActiveTab('browse')} />
              </div>
            </TabsContent>
          </Tabs>

          {/* Contract Info */}
          {deployed && (
            <Card className="mt-12 max-w-2xl mx-auto">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2">
                  <Shield className="h-5 w-5" />
                  Smart Contract
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <a
                  href={`${ACTIVE_CHAIN.explorerUrl}/address/${MARKETPLACE_ADDRESS}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-primary hover:underline inline-flex items-center gap-1"
                >
                  {MARKETPLACE_ADDRESS}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </CardContent>
            </Card>
          )}

          {/* Utility Token Disclaimer */}
          <Card className="mt-8 max-w-2xl mx-auto border-amber-500/30 bg-amber-500/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-sm font-medium">Fontos figyelmeztetés</p>
                  <p className="text-sm text-muted-foreground">
                    A platform non-custodial módon működik. Minden tranzakció 
                    a blockchain-en történik és <strong>visszavonhatatlan</strong>. 
                    A {QCX_TOKEN.symbol} kizárólag utility token, nem befektetési eszköz.
                  </p>
                  <div className="flex gap-4 pt-2">
                    <Link 
                      to="/terms" 
                      className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                    >
                      <FileText className="h-3 w-3" />
                      Felhasználási feltételek
                    </Link>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </>
  );
};

export default Marketplace;
