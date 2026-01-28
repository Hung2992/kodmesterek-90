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
              <a href="#partnerek">Együttműködés</a>
            </Button>
            <Button variant="ghost" asChild>
              <a href="#arak">Árak</a>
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
            <h1 className="text-4xl font-bold mb-6">Mi a Kvantom?</h1>
            <p className="text-xl text-muted-foreground">
              Komplex cégirányítási és pénzügyi platform. Szerepkörök, szerződések, fizetések, 
              affiliate rendszer, szervezetek kezelése, Web3 integráció, staking, NFT tagság - egy helyen.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Mit TUD */}
            <Card className="border-green-200 bg-green-50/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="h-6 w-6" />
                  Mit TUD a Kvantom
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-semibold">👥 Felhasználók & Szerepkörök (19 db):</p>
                <p>✓ Super Admin, Admin, Moderátor, HR Manager</p>
                <p>✓ Könyvelő, Jogász, Marketing, Partner</p>
                <p>✓ Befektető, Tanácsadó, Kapcsolattartó</p>
                <p>✓ Sales Manager, Sales Rep, Inventory Manager</p>
                <p>✓ Warehouse Staff, Logistics</p>
                <p>✓ Felhasználói profilok XP rendszerrel, szintekkel, jelvényekkel</p>
                
                <p className="font-semibold pt-3">🏢 Szervezetek:</p>
                <p>✓ Multi-tenant: több szervezet, egyéni branding</p>
                <p>✓ Saját domain, logó, színek szervezetenként</p>
                <p>✓ Szervezeti tagok meghívása, szerepkörök</p>
                
                <p className="font-semibold pt-3">💼 HR Modul:</p>
                <p>✓ Munkaidő nyilvántartás (be/kilépés, szünetek)</p>
                <p>✓ Szabadság kezelés (igénylés, jóváhagyás, egyenleg)</p>
                <p>✓ Teljesítményértékelés (review-k, célok, értékelések)</p>
                <p>✓ Bérszámfejtés nyilvántartás (bruttó, nettó, levonások)</p>
                <p>✓ Automatikus szabadságkeret kezelés</p>
                
                <p className="font-semibold pt-3">📦 Készlet & Raktár:</p>
                <p>✓ Raktárak kezelése (helyszínek, kapacitás)</p>
                <p>✓ Termékek nyilvántartása (SKU, vonalkód, ár)</p>
                <p>✓ Készletszintek követése (min/max, újrarendelési pont)</p>
                <p>✓ Készletmozgások (bevét, kiadás, transzfer, selejt)</p>
                <p>✓ Automatikus készletfrissítés mozgásoknál</p>
                
                <p className="font-semibold pt-3">📞 CRM & Sales:</p>
                <p>✓ Kapcsolatok kezelése (ügyfelek, cégek)</p>
                <p>✓ Lead-ek követése (forrás, prioritás, státusz)</p>
                <p>✓ Üzletek/Deal-ek pipeline (szakaszok, értékek)</p>
                <p>✓ Tevékenységek naplózása (hívások, emailek, meetingek)</p>
                
                <p className="font-semibold pt-3">📧 Marketing:</p>
                <p>✓ Email kampányok (küldés, ütemezés)</p>
                <p>✓ Kampány statisztikák (megnyitás, kattintás, leiratkozás)</p>
                <p>✓ Feliratkozók kezelése kampányonként</p>
                
                <p className="font-semibold pt-3">🚚 Logisztika:</p>
                <p>✓ Szállítmányok követése (carrier, tracking number)</p>
                <p>✓ Szállítási státuszok (pending → delivered)</p>
                <p>✓ Becsült és tényleges érkezési idők</p>
                
                <p className="font-semibold pt-3">💰 Pénzügyek:</p>
                <p>✓ Fiat tranzakciók (befizetés, kifizetés, egyenleg)</p>
                <p>✓ Kripto tranzakciók (wallet, chain_id, gas)</p>
                <p>✓ Stripe & PayPal fizetés (checkout, webhook)</p>
                <p>✓ Számlák, kifizetések, jutalékok kezelése</p>
                
                <p className="font-semibold pt-3">📄 Szerződések:</p>
                <p>✓ Szerződés sablonok változókkal</p>
                <p>✓ Digitális aláírás (IP, user agent, hash)</p>
                <p>✓ Verziókövetés, lejárati figyelmeztetések</p>
                
                <p className="font-semibold pt-3">🤝 Affiliate / Partner:</p>
                <p>✓ Referral kódok, konverziók követése</p>
                <p>✓ Jutalékok számítása, ismétlődő jutalék</p>
                
                <p className="font-semibold pt-3">🔗 Web3 / Kripto:</p>
                <p>✓ Wallet kezelés, NFT tagság, Staking</p>
                
                <p className="font-semibold pt-3">📊 Egyéb:</p>
                <p>✓ Előfizetés kezelés, KYC, Audit log</p>
                <p>✓ Naptár, események, teendők, AI elemzések</p>
              </CardContent>
            </Card>

            {/* Mit NEM TUD */}
            <Card className="border-red-200 bg-red-50/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <XCircle className="h-6 w-6" />
                  Mit NEM TUD a Kvantom
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-semibold">🚫 Nem helyettesítő szakember:</p>
                <p>✗ Nem könyvelő - nyilvántart, de nem könyvel</p>
                <p>✗ Nem ügyvéd - tárol szerződéseket, de nem jogi tanács</p>
                <p>✗ Nem pénzügyi tanácsadó - a kripto döntés a tied</p>
                <p>✗ Nem HR tanácsadó - támogat, de munkajogi döntés a tiéd</p>
                
                <p className="font-semibold pt-3">🔌 Magyar integrációk (NINCS):</p>
                <p>✗ Nincs NAV online számla</p>
                <p>✗ Nincs Billingo / Számlázz.hu</p>
                <p>✗ Nincs magyar banki API</p>
                <p>✗ Nincs SZÉP kártya, cafeteria</p>
                
                <p className="font-semibold pt-3">💼 HR kapcsolatok:</p>
                <p>✗ Nincs automatikus bérszámfejtés (csak nyilvántartás)</p>
                <p>✗ Nincs magyar TB, SZJA kalkuláció</p>
                <p>✗ Nincs jelenléti ív / biometrikus beléptetés</p>
                
                <p className="font-semibold pt-3">📦 Készlet korlátok:</p>
                <p>✗ Nincs vonalkód olvasó integráció</p>
                <p>✗ Nincs automatikus beszerzés</p>
                <p>✗ Nincs webshop szinkronizáció</p>
                
                <p className="font-semibold pt-3">📞 CRM-kapcsolatok:</p>
                <p>✗ Nincs automatikus tervezés email küldés (csak kampány)</p>
                <p>✗ Nincs telefon integráció (VoIP)</p>
                <p>✗ Nincs közösségi média integráció</p>
                
                <p className="font-semibold pt-3">🚚 Logisztika korlátok:</p>
                <p>✗ Nincs valós idejű GPS követés</p>
                <p>✗ Nincs futár API integráció (GLS, DPD, stb.)</p>
                
                <p className="font-semibold pt-3">⚙️ Technikai korlátok:</p>
                <p>✗ Nem működök offline</p>
                <p>✗ Nincs mobil app (csak böngésző)</p>
                <p>✗ Nincs 24/7-es ügyfélszolgálat</p>
                <p>✗ Web3: csak EVM kompatibilis láncok</p>
                
                <p className="font-semibold pt-3">⚠️ Amit nem vállalunk:</p>
                <p>✗ Nem garantálunk hozamot (staking, kripto)</p>
                <p>✗ Nem skálázódik 10 000+ felhasználóra</p>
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
                  <h3 className="font-semibold mb-2">Kis cégek</h3>
                  <p className="text-sm text-muted-foreground">
                    Akiknek nincs pénzük SAP-ra, de az Excel már kevés
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <Users className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <h3 className="font-semibold mb-2">Csapatok</h3>
                  <p className="text-sm text-muted-foreground">
                    Ahol többen dolgoznak és tudni akarják, ki mit csinált
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <Target className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <h3 className="font-semibold mb-2">Akik nem szeretik a bonyolultat</h3>
                  <p className="text-sm text-muted-foreground">
                    Nincs tanfolyam, nincs implementáció, belépsz és használod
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
            <h2 className="text-3xl font-bold mb-4">Mire jó?</h2>
            <p className="text-lg text-muted-foreground">
              Ha ezek a problémáid, lehet, hogy hasznos. Ha nem ezek, valószínűleg nem.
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
            <h2 className="text-3xl font-bold mb-4">Együttműködés</h2>
            <p className="text-lg text-muted-foreground">
              Keresünk embereket, akikkel dolgozhatunk. Itt van, mit tudunk adni és mit várunk.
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
                <p><strong>Amit kapnál:</strong></p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Működő szoftver, nem prezentáció</li>
                  <li>Előfizetéses modell, nincs varázslat</li>
                  <li>Kis csapat, olcsón működünk</li>
                </ul>
                <p><strong>Amire kellene a pénz:</strong></p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Marketing - mert a szoftver hiába jó, ha nem tudnak róla</li>
                  <li>Fejlesztés - több ember, gyorsabb haladás</li>
                </ul>
                <p className="text-amber-600 text-xs mt-2">
                  Nem ígérünk 10x megtérülést. Nem tudunk jósolni.
                </p>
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
            <h2 className="text-3xl font-bold text-center mb-12">Kik csináljuk ezt?</h2>
            
            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Kik vagyunk?</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground space-y-4">
                  <p>
                    Pár ember, aki programoz. Nem startup, nem tech óriás. Nincs befektetőnk, nincs PR csapatunk.
                  </p>
                  <p>
                    Azért csináljuk ezt, mert sok kis céget látunk küszködni Excel táblákkal, 
                    miközben a normális szoftverek vagy drágák, vagy bonyolultak.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Hogyan gondolkodunk?</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground space-y-4">
                  <p><strong>Nem hazudunk.</strong> Ha valamit nem tud a szoftver, azt mondjuk.</p>
                  <p><strong>Nem bonyolítunk.</strong> Ami egyszerűen megoldható, azt egyszerűen oldjuk meg.</p>
                  <p><strong>Nem nézünk le.</strong> Te érted a cégedet, mi csak egy eszközt adunk.</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Mire épül a Kvantom?</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground space-y-2">
                  <p><strong>Frontend:</strong> React, TypeScript, Tailwind CSS</p>
                  <p><strong>Backend:</strong> Supabase (PostgreSQL adatbázis)</p>
                  <p><strong>Hosting:</strong> Felhőben fut, nem kell szerver</p>
                  <p className="text-sm pt-2">
                    Modern technológia, de a Kvantom az, amit mi építettünk rá. Az adataid a tiéd maradnak.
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

      {/* 5. SZEKCIÓ: Árak */}
      <section id="arak" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Mennyibe kerül?</h2>
            <p className="text-lg text-muted-foreground">
              Nincs rejtett költség, nincs apróbetűs rész. Ezek az árak.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Ingyenes */}
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Próba</CardTitle>
                <div className="mt-4">
                  <span className="text-3xl font-bold">0 Ft</span>
                  <span className="text-muted-foreground">/hó</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>✓ 14 nap, korlátlanul</p>
                <p>✓ Minden funkció elérhető</p>
                <p>✓ Nincs bankkártya szükséges</p>
                <p className="text-muted-foreground pt-2">
                  Utána vagy fizetsz, vagy töröljük az adatokat. Nem zaklatunk.
                </p>
              </CardContent>
            </Card>

            {/* Alap */}
            <Card className="border-primary">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Alap</CardTitle>
                <div className="mt-4">
                  <span className="text-3xl font-bold">9 900 Ft</span>
                  <span className="text-muted-foreground">/hó</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>✓ 5 felhasználó</p>
                <p>✓ Összes alapfunkció</p>
                <p>✓ Email támogatás</p>
                <p>✓ 10 GB tárhely</p>
                <p className="text-muted-foreground pt-2">
                  Legtöbb kis cégnek ez elég.
                </p>
              </CardContent>
            </Card>

            {/* Profi */}
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Csapat</CardTitle>
                <div className="mt-4">
                  <span className="text-3xl font-bold">24 900 Ft</span>
                  <span className="text-muted-foreground">/hó</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>✓ 20 felhasználó</p>
                <p>✓ Minden funkció</p>
                <p>✓ Prioritásos támogatás</p>
                <p>✓ 50 GB tárhely</p>
                <p>✓ API hozzáférés</p>
                <p className="text-muted-foreground pt-2">
                  Ha többen vagytok vagy több adat kell.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Őszinte megjegyzés */}
          <div className="mt-8 max-w-2xl mx-auto text-center">
            <p className="text-sm text-muted-foreground">
              <strong>Nagyobb cég vagy?</strong> Írj nekünk, megbeszéljük. Nem csinálunk belőle titkot.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Az árak ÁFA nélkül értendők. Éves fizetésnél 2 hónap ajándék.
            </p>
          </div>
        </div>
      </section>

      {/* Lábjegyzet */}
      <footer className="py-8 border-t bg-muted/30">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2024 Kvantom Platform</p>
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
