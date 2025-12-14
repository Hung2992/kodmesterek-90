import React from 'react';
import { Navbar } from '@/components/Navbar';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, AlertTriangle, Coins, Shield, Scale } from 'lucide-react';
import { QCX_TOKEN, ACTIVE_CHAIN } from '@/lib/web3/config';

const TermsOfService: React.FC = () => {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-20">
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">
              <FileText className="h-3 w-3 mr-1" />
              Jogi dokumentum
            </Badge>
            <h1 className="text-4xl font-bold mb-4">Felhasználási Feltételek</h1>
            <p className="text-muted-foreground">
              Utolsó frissítés: {new Date().toLocaleDateString('hu-HU')}
            </p>
          </div>

          <div className="space-y-8">
            {/* Utility Token Disclaimer - Most Important */}
            <Card className="border-primary/50 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <AlertTriangle className="h-5 w-5" />
                  Fontos figyelmeztetés a {QCX_TOKEN.symbol} tokenről
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  A <strong>{QCX_TOKEN.name} ({QCX_TOKEN.symbol})</strong> kizárólag a platform 
                  funkcióinak elérésére szolgáló <strong>utility token</strong>.
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>A token <strong>nem befektetési eszköz</strong></li>
                  <li>Nem jelent tulajdonrészt a vállalatban</li>
                  <li>Nem biztosít osztalékjogot vagy profit részesedést</li>
                  <li>Nem ígérünk értéknövekedést vagy pénzügyi hozamot</li>
                  <li>A token kizárólag a platform szolgáltatásainak elérésére használható</li>
                </ul>
              </CardContent>
            </Card>

            {/* Service Description */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Coins className="h-5 w-5" />
                  1. Szolgáltatás leírása
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>
                  A Quantum2025Mind platform decentralizált szolgáltatásokat nyújt a {ACTIVE_CHAIN.name} 
                  blockchain hálózaton. A platform használatához {QCX_TOKEN.symbol} token szükséges.
                </p>
                <p>
                  Az előfizetések on-chain smart contract-on keresztül működnek, ami biztosítja 
                  az átláthatóságot és a biztonságot.
                </p>
              </CardContent>
            </Card>

            {/* Blockchain Transactions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  2. Blockchain tranzakciók
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>
                  <strong>A blockchain tranzakciók visszavonhatatlanok.</strong> Miután egy 
                  tranzakció a hálózaton megerősítésre került, nem lehet visszafordítani.
                </p>
                <ul className="list-disc list-inside space-y-2">
                  <li>A felhasználó felelős a helyes wallet cím megadásáért</li>
                  <li>Hálózati díjak (gas fee) a felhasználót terhelik</li>
                  <li>Nem vállalunk felelősséget harmadik fél wallet szolgáltatásaiért</li>
                  <li>Hálózati problémák vagy congestio esetén a tranzakciók késhetnek</li>
                </ul>
              </CardContent>
            </Card>

            {/* Subscription Terms */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  3. Előfizetési feltételek
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>Az előfizetések a smart contract-ban meghatározott időtartamra szólnak:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li><strong>Havi előfizetés:</strong> 30 nap</li>
                  <li><strong>Éves előfizetés:</strong> 365 nap</li>
                </ul>
                <p>
                  Az előfizetés lejárta után a prémium funkciók elérhetetlenné válnak. 
                  Új előfizetés vásárlásával meghosszabbítható.
                </p>
              </CardContent>
            </Card>

            {/* Liability */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scale className="h-5 w-5" />
                  4. Felelősség korlátozása
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>Nem vállalunk felelősséget:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Blockchain hálózati problémákból eredő károkért</li>
                  <li>Harmadik fél wallet szolgáltatások hibáiért</li>
                  <li>Token árfolyam ingadozásából eredő veszteségekért</li>
                  <li>Elveszett vagy ellopott private key-ek miatti hozzáférés elvesztéséért</li>
                  <li>Smart contract exploit-ok vagy sebezhetőségek miatti károkért</li>
                </ul>
              </CardContent>
            </Card>

            {/* Governing Law */}
            <Card>
              <CardHeader>
                <CardTitle>5. Alkalmazandó jog</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  Jelen feltételekre a magyar jog az irányadó. Bármely vita esetén 
                  a magyar bíróságok illetékesek.
                </p>
              </CardContent>
            </Card>

            {/* Contact */}
            <Card>
              <CardHeader>
                <CardTitle>6. Kapcsolat</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  Kérdések esetén kérjük, vegye fel velünk a kapcsolatot a platform 
                  hivatalos csatornáin keresztül.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default TermsOfService;
