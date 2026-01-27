import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, 
  Shield, 
  FileText, 
  Calculator, 
  Scale, 
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Building2,
  Handshake,
  Target
} from 'lucide-react';

/**
 * LandingPage - Őszinte, tiszta bemutató oldal
 * 
 * 4 szekció:
 * 1. Mi ez a szoftver, kinek való
 * 2. Milyen problémákat old meg
 * 3. Partnereknek
 * 4. Bemutatkozás
 */
export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigáció */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <span className="text-xl font-bold">Kvantom Platform</span>
          <div className="flex gap-4">
            <Button variant="ghost" asChild>
              <a href="#mi-ez">Mi ez?</a>
            </Button>
            <Button variant="ghost" asChild>
              <a href="#problémák">Problémák</a>
            </Button>
            <Button variant="ghost" asChild>
              <a href="#partnerek">Partnereknek</a>
            </Button>
            <Button variant="ghost" asChild>
              <a href="#rolunk">Rólunk</a>
            </Button>
            <Button asChild>
              <Link to="/auth">Belépés</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* 1. SZEKCIÓ: Mi ez a szoftver */}
      <section id="mi-ez" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h1 className="text-4xl font-bold mb-6">Mi ez a szoftver?</h1>
            <p className="text-xl text-muted-foreground">
              Egy cégirányítási rendszer. Nem mesterséges intelligencia csoda, nem blockchain varázslat. 
              Egyszerű eszköz, ami segít rendszerezni a céged működését.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Mit TUD */}
            <Card className="border-green-200 bg-green-50/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="h-6 w-6" />
                  Mit TUD a szoftver
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>✓ Felhasználók kezelése különböző jogosultságokkal</p>
                <p>✓ Pénzügyi tranzakciók nyilvántartása</p>
                <p>✓ Szerződések tárolása és kezelése</p>
                <p>✓ Egyszerű riportok és kimutatások</p>
                <p>✓ Teendők és projektek nyomon követése</p>
                <p>✓ Szerepkör alapú hozzáférés (admin, könyvelő, marketing, stb.)</p>
                <p>✓ PDF export dokumentumokhoz</p>
                <p>✓ Alapvető analitika és statisztikák</p>
              </CardContent>
            </Card>

            {/* Mit NEM TUD */}
            <Card className="border-red-200 bg-red-50/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <XCircle className="h-6 w-6" />
                  Mit NEM TUD a szoftver
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>✗ Nem helyettesíti a könyvelőt vagy az ügyvédet</p>
                <p>✗ Nem varázsol profitot a semmiből</p>
                <p>✗ Nem oldja meg automatikusan a problémákat</p>
                <p>✗ Nem integrálódik minden külső rendszerrel</p>
                <p>✗ Nem csinál valódi AI döntéseket (csak riportokat)</p>
                <p>✗ Nem működik internet nélkül</p>
                <p>✗ Nem képes komplex vállalatirányításra (ERP szintű)</p>
                <p>✗ Nincs magyar NAV integráció</p>
              </CardContent>
            </Card>
          </div>

          {/* Kinek való */}
          <div className="mt-16 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8">Kinek való?</h2>
            <div className="grid sm:grid-cols-3 gap-6">
              <Card>
                <CardContent className="pt-6 text-center">
                  <Building2 className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <h3 className="font-semibold mb-2">Kisvállalkozások</h3>
                  <p className="text-sm text-muted-foreground">
                    5-50 fős cégek, akiknek kell egy egyszerű rendszer
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <Users className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <h3 className="font-semibold mb-2">Csapatok</h3>
                  <p className="text-sm text-muted-foreground">
                    Akiknek fontos, hogy mindenki lássa, ki mit csinál
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <Target className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <h3 className="font-semibold mb-2">Kezdők</h3>
                  <p className="text-sm text-muted-foreground">
                    Akik most kezdik szervezni a cégüket és egyszerű megoldást keresnek
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SZEKCIÓ: Milyen problémákat old meg */}
      <section id="problémák" className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Milyen problémákat old meg?</h2>
            <p className="text-lg text-muted-foreground">
              Ezek a tipikus gondok, amikben segíthet. De ne várj csodát.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <Card>
              <CardHeader>
                <AlertTriangle className="h-8 w-8 text-amber-500 mb-2" />
                <CardTitle className="text-lg">Káosz a jogosultságokban</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p className="mb-2"><strong>Probléma:</strong> Mindenki mindenhez hozzáfér, vagy senki nem fér hozzá semmihez.</p>
                <p><strong>Megoldás:</strong> Szerepkörök beállítása - ki mit láthat és mit csinálhat.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <FileText className="h-8 w-8 text-blue-500 mb-2" />
                <CardTitle className="text-lg">Szerződések elvesznek</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p className="mb-2"><strong>Probléma:</strong> Email-ben, mappákban, papíron szétszórva.</p>
                <p><strong>Megoldás:</strong> Egy helyen tárolva, kereshető, lejárati figyelmeztetéssel.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Calculator className="h-8 w-8 text-green-500 mb-2" />
                <CardTitle className="text-lg">Pénzügyi átláthatatlanság</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p className="mb-2"><strong>Probléma:</strong> Nem tudod, mennyi pénz jön-megy.</p>
                <p><strong>Megoldás:</strong> Egyszerű tranzakció nyilvántartás és összesítők.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-8 w-8 text-purple-500 mb-2" />
                <CardTitle className="text-lg">Ki csinál mit?</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p className="mb-2"><strong>Probléma:</strong> Senki nem tudja, kinek mi a feladata.</p>
                <p><strong>Megoldás:</strong> Feladatok, projektek, felelősök egy helyen.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-8 w-8 text-red-500 mb-2" />
                <CardTitle className="text-lg">Adatbiztonság hiánya</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p className="mb-2"><strong>Probléma:</strong> Excelelek USB-n, Google Drive megosztva mindenkivel.</p>
                <p><strong>Megoldás:</strong> Központi, jogosultságokkal védett adattárolás.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-8 w-8 text-indigo-500 mb-2" />
                <CardTitle className="text-lg">Nincs áttekintés</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p className="mb-2"><strong>Probléma:</strong> Nem látod egyben, mi történik a cégben.</p>
                <p><strong>Megoldás:</strong> Dashboard az alapvető mutatókkal.</p>
              </CardContent>
            </Card>
          </div>

          {/* Őszinte figyelmeztetés */}
          <div className="mt-12 max-w-2xl mx-auto">
            <Card className="border-amber-300 bg-amber-50/50">
              <CardContent className="pt-6">
                <p className="text-center text-amber-800">
                  <strong>Fontos:</strong> Ez a szoftver nem old meg mindent. Ha komoly problémáid vannak 
                  (jogi, pénzügyi, HR), keresd fel a megfelelő szakembert. Ez csak egy eszköz a kezedben.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 3. SZEKCIÓ: Partnereknek */}
      <section id="partnerek" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Partnereknek</h2>
            <p className="text-lg text-muted-foreground">
              Ha szeretnél velünk dolgozni, itt van, amit tudnod kell.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Handshake className="h-6 w-6 text-primary" />
                  Befektetőknek
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p><strong>Mit kínálunk:</strong></p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Működő szoftver, nem csak ötlet</li>
                  <li>Egyértelmű üzleti modell (előfizetés + licenc)</li>
                  <li>Kis csapat, alacsony költségek</li>
                  <li>Magyar piac ismeret</li>
                </ul>
                <p><strong>Mire keresünk befektetőt:</strong></p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Marketing és értékesítés</li>
                  <li>Csapat bővítése</li>
                  <li>Új funkciók fejlesztése</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scale className="h-6 w-6 text-primary" />
                  Viszonteladóknak
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p><strong>Partner program:</strong></p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Jutalék az általad hozott ügyfelek után</li>
                  <li>Saját partner dashboard</li>
                  <li>Marketing anyagok</li>
                  <li>Támogatás a bevezetéshez</li>
                </ul>
                <p><strong>Kinek jó ez:</strong></p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>IT tanácsadók</li>
                  <li>Könyvelőirodák</li>
                  <li>Üzleti tanácsadók</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-6 w-6 text-primary" />
                  Integrációs partnerek
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p><strong>Ha van saját szoftvered:</strong></p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>API hozzáférés (fejlesztés alatt)</li>
                  <li>Közös fejlesztési lehetőségek</li>
                  <li>White-label opció tárgyalható</li>
                </ul>
                <p className="text-amber-600">
                  <strong>Őszintén:</strong> Még nem minden integráció kész. Beszéljük meg, mit tudunk.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-6 w-6 text-primary" />
                  Hogyan kezdjünk?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p>1. Küldj egy emailt: <strong>partner@kvantom.hu</strong></p>
                <p>2. Beszélünk telefonon vagy személyesen</p>
                <p>3. Megbeszéljük a részleteket</p>
                <p>4. Ha összejön, szerződés és indulás</p>
                <p className="text-muted-foreground italic">
                  Nem ígérünk gyors meggazdagodást. Tisztességes együttműködést igen.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 4. SZEKCIÓ: Bemutatkozás */}
      <section id="rolunk" className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Rólunk - A tiszta igazság</h2>
            
            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Kik vagyunk?</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground space-y-4">
                  <p>
                    Egy kis magyar csapat, akik szeretnek szoftvert fejleszteni. Nem vagyunk óriásvállalat, 
                    nincs mögöttünk több millió dolláros befektető. Vannak viszont éveink tapasztalatunk és 
                    hitünk abban, hogy a kis cégeknek is jár használható szoftver.
                  </p>
                  <p>
                    A Kvantom Platformot azért hoztuk létre, mert láttuk, hogy sok kisvállalkozó Excelben 
                    és papíron nyilvántart mindent, vagy drága, bonyolult rendszereket kell használniuk.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Mit hiszünk?</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground space-y-4">
                  <p><strong>1. Az őszinteség fontosabb, mint az eladás.</strong></p>
                  <p className="ml-4">
                    Inkább mondjuk meg előre, hogy valamit nem tudunk, minthogy utólag derüljön ki.
                  </p>
                  
                  <p><strong>2. Az egyszerűség érték.</strong></p>
                  <p className="ml-4">
                    Nem akarunk mindent tudó rendszert. Olyat akarunk, amit meg lehet tanulni egy délután alatt.
                  </p>
                  
                  <p><strong>3. A felhasználó nem hülye.</strong></p>
                  <p className="ml-4">
                    Tiszteljük, hogy te is értesz a saját cégeid. Mi csak egy eszközt adunk.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Miért "Kvantom"?</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  <p>
                    Mert jól hangzik. Ennyi. Nem használunk kvantum számítógépet, nem vagyunk 
                    következő generációs technológia. A név maradt, a felfuvalkodottság ment.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-primary/30">
                <CardHeader>
                  <CardTitle>Elérhetőség</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p><strong>Email:</strong> info@kvantom.hu</p>
                  <p><strong>Telefon:</strong> +36 1 XXX XXXX (munkanapokon 9-17)</p>
                  <p><strong>Cím:</strong> Budapest, Magyarország</p>
                  <p className="text-sm text-muted-foreground mt-4">
                    Válaszolunk, de ne várj 5 percen belüli reakciót. Dolgozunk is.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Lábjegyzet */}
      <footer className="py-8 border-t bg-muted/30">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2024 Kvantom Platform. Magyar fejlesztés, magyar problémákra.</p>
          <div className="flex justify-center gap-4 mt-4">
            <Link to="/terms" className="hover:text-primary">ÁSZF</Link>
            <Link to="/privacy" className="hover:text-primary">Adatvédelem</Link>
            <Link to="/auth" className="hover:text-primary">Belépés</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
