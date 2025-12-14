import React from 'react';
import { Navbar } from '@/components/Navbar';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lock, Database, Eye, Trash2, Globe, Shield } from 'lucide-react';
import { QCX_TOKEN, ACTIVE_CHAIN } from '@/lib/web3/config';

const PrivacyPolicy: React.FC = () => {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-20">
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">
              <Lock className="h-3 w-3 mr-1" />
              Adatvédelem
            </Badge>
            <h1 className="text-4xl font-bold mb-4">Adatvédelmi Irányelvek</h1>
            <p className="text-muted-foreground">
              Utolsó frissítés: {new Date().toLocaleDateString('hu-HU')}
            </p>
          </div>

          <div className="space-y-8">
            {/* Introduction */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Bevezetés
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>
                  A Quantum2025Mind elkötelezett az Ön adatainak védelme mellett. 
                  Ez az adatvédelmi irányelv ismerteti, hogyan gyűjtjük, használjuk 
                  és védjük az Ön adatait.
                </p>
                <p>
                  Platformunk a <strong>{ACTIVE_CHAIN.name}</strong> blockchain hálózaton működik, 
                  ami egyedi adatvédelmi megfontolásokat igényel.
                </p>
              </CardContent>
            </Card>

            {/* Data Collection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  1. Gyűjtött adatok
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <h4 className="font-semibold text-foreground">Amit gyűjtünk:</h4>
                <ul className="list-disc list-inside space-y-2">
                  <li><strong>Wallet cím:</strong> A blockchain interakciókhoz szükséges</li>
                  <li><strong>Tranzakciós előzmények:</strong> Előfizetések és fizetések nyilvántartása</li>
                  <li><strong>E-mail cím:</strong> Csak ha regisztrál (opcionális)</li>
                </ul>

                <h4 className="font-semibold text-foreground mt-6">Amit NEM gyűjtünk:</h4>
                <ul className="list-disc list-inside space-y-2">
                  <li>Banki adatok</li>
                  <li>Személyazonosító okmány adatai</li>
                  <li>Pontos földrajzi helyzet</li>
                  <li>Private key-ek (soha nem kérjük!)</li>
                </ul>
              </CardContent>
            </Card>

            {/* Blockchain Transparency */}
            <Card className="border-primary/50 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Globe className="h-5 w-5" />
                  2. Blockchain átláthatóság
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>
                  <strong>Fontos:</strong> A blockchain technológia természetéből adódóan 
                  bizonyos adatok nyilvánosak:
                </p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Wallet címek és egyenlegek nyilvánosan megtekinthetők</li>
                  <li>Tranzakciók a blockchain-en örökre rögzítésre kerülnek</li>
                  <li>Smart contract interakciók nyomon követhetők</li>
                </ul>
                <p>
                  A nyilvános wallet cím nem köthető személyhez, amíg Ön nem osztja meg 
                  az összekapcsoló információkat.
                </p>
              </CardContent>
            </Card>

            {/* Data Usage */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  3. Adatfelhasználás
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>Az adatait a következő célokra használjuk:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Szolgáltatásaink nyújtása és fejlesztése</li>
                  <li>Előfizetési státusz ellenőrzése</li>
                  <li>Ügyfélszolgálati támogatás</li>
                  <li>Biztonsági monitorozás és csalás megelőzés</li>
                </ul>
                <p className="mt-4">
                  <strong>Nem értékesítjük</strong> és <strong>nem osztjuk meg</strong> 
                  az adatait harmadik felekkel marketing célokból.
                </p>
              </CardContent>
            </Card>

            {/* Data Retention */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trash2 className="h-5 w-5" />
                  4. Adatmegőrzés és törlés
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>
                  Az off-chain adatokat a szolgáltatás nyújtásához szükséges ideig őrizzük meg.
                </p>
                <p>
                  <strong>Törlési jog (GDPR):</strong> Kérheti személyes adatainak törlését 
                  az adatbázisunkból. Fontos megjegyezni, hogy a blockchain-en rögzített 
                  tranzakciók technológiai okokból nem törölhetők.
                </p>
              </CardContent>
            </Card>

            {/* Security */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  5. Biztonság
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>Az adatok védelmére a következő intézkedéseket alkalmazzuk:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Titkosított adatbázis kapcsolatok (SSL/TLS)</li>
                  <li>Row Level Security (RLS) a Supabase-ben</li>
                  <li>Rendszeres biztonsági auditok</li>
                  <li>Minimális adatgyűjtés elve</li>
                </ul>
              </CardContent>
            </Card>

            {/* Cookie Policy */}
            <Card>
              <CardHeader>
                <CardTitle>6. Sütik (Cookies)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>
                  Funkcionális sütiket használunk a platform működéséhez. 
                  Harmadik fél tracking cookie-kat NEM használunk.
                </p>
              </CardContent>
            </Card>

            {/* Contact */}
            <Card>
              <CardHeader>
                <CardTitle>7. Kapcsolat</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  Adatvédelmi kérdésekkel kapcsolatban kérjük, vegye fel velünk a 
                  kapcsolatot a platform hivatalos csatornáin keresztül.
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

export default PrivacyPolicy;
