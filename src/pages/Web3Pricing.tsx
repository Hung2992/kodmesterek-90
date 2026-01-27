import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import Footer from '@/components/layout/Footer';
import WalletButton from '@/components/web3/WalletButton';
import Web3PricingCard from '@/components/web3/Web3PricingCard';
import { useWeb3 } from '@/contexts/Web3Context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { QCX_TOKEN, ACTIVE_CHAIN } from '@/lib/web3/config';
import { Coins, Shield, Zap, Globe, AlertTriangle, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

const Web3Pricing: React.FC = () => {
  const { isConnected, address } = useWeb3();
  const { user } = useAuth();

  const handlePaymentSuccess = async (txHash: string, tier: string) => {
    if (!user) {
      toast.warning('Bejelentkezés szükséges', {
        description: 'A fizetés rögzítéséhez jelentkezz be!'
      });
      return;
    }

    try {
      const { error } = await supabase.from('payments').insert({
        user_id: user.id,
        amount: 0,
        currency: 'QCX',
        status: 'completed',
        tier: tier,
        stripe_payment_intent_id: txHash
      });
      
      if (error) {
        throw error;
      }
      
      toast.success('Előfizetés aktiválva!', {
        description: 'Köszönjük a vásárlást!'
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ismeretlen hiba';
      console.error('Error recording payment:', error);
      toast.error('Hiba történt', {
        description: `A fizetés rögzítése sikertelen: ${errorMessage}`
      });
    }
  };

  return (
    <>
      <Navbar />
      
      <main className="min-h-screen bg-background pt-20">
        <div className="container mx-auto px-4 py-12">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">
              <Coins className="h-3 w-3 mr-1" />
              {ACTIVE_CHAIN.name} Network
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Web3 Előfizetések
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Fizess <span className="text-primary font-semibold">{QCX_TOKEN.symbol}</span> tokennel 
              és élvezd a decentralizált fizetés előnyeit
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

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            <Card className="text-center">
              <CardHeader>
                <Shield className="h-10 w-10 mx-auto text-primary mb-2" />
                <CardTitle className="text-lg">Biztonságos</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Blockchain alapú fizetés, teljes átláthatósággal
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <Zap className="h-10 w-10 mx-auto text-primary mb-2" />
                <CardTitle className="text-lg">Azonnali</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Másodpercek alatt feldolgozott tranzakciók
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <Globe className="h-10 w-10 mx-auto text-primary mb-2" />
                <CardTitle className="text-lg">Globális</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Bárhonnan fizethetsz, nincs banki korlát
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Web3PricingCard 
              tier="basic" 
              onPaymentSuccess={(tx) => handlePaymentSuccess(tx, 'basic')}
            />
            <Web3PricingCard 
              tier="pro" 
              isPopular 
              onPaymentSuccess={(tx) => handlePaymentSuccess(tx, 'pro')}
            />
            <Web3PricingCard 
              tier="enterprise"
              onPaymentSuccess={(tx) => handlePaymentSuccess(tx, 'enterprise')}
            />
          </div>

          {/* Token Info */}
          <Card className="mt-16 max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Coins className="h-6 w-6" />
                {QCX_TOKEN.name} ({QCX_TOKEN.symbol})
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">
                A QCX token a Quantum2025Mind ökoszisztéma natív fizetési tokenje.
                Használd előfizetésekhez, szolgáltatásokhoz és jutalmakhoz.
              </p>
              <div className="flex justify-center gap-4 flex-wrap">
                <Badge variant="outline">Polygon Network</Badge>
                <Badge variant="outline">ERC-20 Token</Badge>
                <Badge variant="outline">Alacsony díjak</Badge>
              </div>
              {QCX_TOKEN.address !== '0x0000000000000000000000000000000000000000' && (
                <a 
                  href={`${ACTIVE_CHAIN.explorerUrl}/address/${QCX_TOKEN.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary text-sm hover:underline inline-flex items-center gap-1"
                >
                  Contract megtekintése Polygonscan-on →
                </a>
              )}
            </CardContent>
          </Card>

          {/* Utility Token Disclaimer */}
          <Card className="mt-8 max-w-2xl mx-auto border-amber-500/30 bg-amber-500/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-sm font-medium">Fontos figyelmeztetés</p>
                  <p className="text-sm text-muted-foreground">
                    A {QCX_TOKEN.symbol} kizárólag a platform funkcióinak elérésére szolgáló 
                    utility token, <strong>nem befektetési eszköz</strong>. Nem ígérünk 
                    értéknövekedést vagy pénzügyi hozamot. A blockchain tranzakciók visszavonhatatlanok.
                  </p>
                  <div className="flex gap-4 pt-2">
                    <Link 
                      to="/terms" 
                      className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                    >
                      <FileText className="h-3 w-3" />
                      Felhasználási feltételek
                    </Link>
                    <Link 
                      to="/privacy" 
                      className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                    >
                      <Shield className="h-3 w-3" />
                      Adatvédelem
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

export default Web3Pricing;
