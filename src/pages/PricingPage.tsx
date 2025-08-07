import React from 'react';
import { PricingTable } from '@/components/subscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Shield, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const PricingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <Sparkles className="h-16 w-16 text-primary animate-pulse" />
          </div>
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Válaszd ki a számodra tökéletes csomagot
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Fejlessze tovább projektjeit professzionális eszközeinkkel. 
            Minden csomag 14 napos ingyenes próbaidőszakot tartalmaz.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/auth">
              <Button variant="outline" size="lg">
                Bejelentkezés
              </Button>
            </Link>
            <Link to="/">
              <Button variant="ghost" size="lg">
                Vissza a főoldalra
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Highlight */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader className="text-center">
              <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Biztonság</CardTitle>
              <CardDescription>
                Kvantum-szintű titkosítás és adatbiztonság minden csomagban
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="border-secondary/20 bg-gradient-to-br from-secondary/5 to-transparent">
            <CardHeader className="text-center">
              <Zap className="h-12 w-12 text-secondary mx-auto mb-4" />
              <CardTitle>Teljesítmény</CardTitle>
              <CardDescription>
                Villámgyors feldolgozás és valós idejű szinkronizálás
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
            <CardHeader className="text-center">
              <Sparkles className="h-12 w-12 text-accent mx-auto mb-4" />
              <CardTitle>Innováció</CardTitle>
              <CardDescription>
                Legújabb AI és kvantum technológiák támogatása
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Pricing Table */}
        <div className="mb-16">
          <PricingTable />
        </div>

        {/* FAQ Section */}
        <Card className="mb-16">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">Gyakran Ismételt Kérdések</CardTitle>
            <CardDescription>
              A leggyakoribb kérdések és válaszok az előfizetéseinkkel kapcsolatban
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-2">Lemondhatom bármikor?</h3>
                <p className="text-muted-foreground">
                  Igen, bármikor lemondhatod az előfizetést. A szolgáltatás az előfizetési időszak végéig aktív marad.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Van ingyenes próbaidőszak?</h3>
                <p className="text-muted-foreground">
                  Minden fizetős csomag 14 napos ingyenes próbaidőszakot tartalmaz. Lemondás esetén nem számítunk fel díjat.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Válthatom a csomagokat?</h3>
                <p className="text-muted-foreground">
                  Igen, bármikor frissítheted vagy visszaléphetsz más csomagra. A változások azonnal életbe lépnek.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Milyen fizetési módokat fogadnak el?</h3>
                <p className="text-muted-foreground">
                  Elfogadunk minden főbb bankkártyát (Visa, Mastercard, American Express) és PayPal-t is.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
            <CardContent className="p-8">
              <h2 className="text-3xl font-bold mb-4">Készen állsz a kezdésre?</h2>
              <p className="text-lg text-muted-foreground mb-6">
                Csatlakozz több ezer fejlesztőhöz, akik már használják platformunkat
              </p>
              <Link to="/auth">
                <Button size="lg" className="text-lg px-8 py-6">
                  Regisztráció ingyen
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;