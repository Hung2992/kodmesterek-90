import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Shield, Key, Lock, FileCode, Settings, Server, Cpu, Globe, Gavel, Rocket } from "lucide-react";
import { LicensingStructure } from '@/components/licensing/LicensingStructure';
import { SecurityLayer } from '@/components/licensing/SecurityLayer';
import { FutureStrategy } from '@/components/licensing/FutureStrategy';
import { EconomicMap } from '@/components/licensing/EconomicMap';
import { SocialImpact } from '@/components/licensing/SocialImpact';
import { LicenseBlueprint } from '@/components/licensing/blueprint/LicenseBlueprint';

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
            
            <SecurityLayer />
            <Separator className="my-6" />
            
            <FutureStrategy />
            <Separator className="my-6" />
            
            <EconomicMap />
            <Separator className="my-6" />
            
            <SocialImpact />
            <Separator className="my-6" />
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
                  Mit licencelsz?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-2">
                  <li>AI motorok (pl.: Smart Email Nexus)</li>
                  <li>Kvantum technológiai modulok (pl.: Wi-Fi/Bluetooth/Encryption)</li>
                  <li>Backend API-k (pl.: LovableAuth, NexusCore)</li>
                  <li>Tokenizációs rendszer (pl.: QuantumBank rendszerek)</li>
                  <li>Frontend UI/UX komponensek (pl.: Lovable Design Kit)</li>
                  <li>Teljes SaaS platform white-label verziója</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <Key className="h-5 w-5 mr-2 text-nexus-secondary" />
                  Licensztípusok
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="text-left p-2 border-b">Típus</th>
                        <th className="text-left p-2 border-b">Használati jog</th>
                        <th className="text-left p-2 border-b">Kód hozzáférés</th>
                        <th className="text-left p-2 border-b">Ár</th>
                        <th className="text-left p-2 border-b">Célközönség</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-2 border-b"><Badge className="bg-blue-500">Basic License</Badge></td>
                        <td className="p-2 border-b">Csak használat</td>
                        <td className="p-2 border-b">Nincs</td>
                        <td className="p-2 border-b">200.000 Ft/hó</td>
                        <td className="p-2 border-b">KKV-k</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-b"><Badge className="bg-green-500">Pro License</Badge></td>
                        <td className="p-2 border-b">Használat + testreszabás</td>
                        <td className="p-2 border-b">Részleges hozzáférés</td>
                        <td className="p-2 border-b">500.000 Ft/hó</td>
                        <td className="p-2 border-b">Fejlesztők</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-b"><Badge className="bg-purple-500">Enterprise License</Badge></td>
                        <td className="p-2 border-b">Full access + SLA</td>
                        <td className="p-2 border-b">Teljes hozzáférés, de zárt repo</td>
                        <td className="p-2 border-b">1.5-3M Ft/hó</td>
                        <td className="p-2 border-b">Nagyvállalatok</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-b"><Badge className="bg-amber-500">Exclusive License</Badge></td>
                        <td className="p-2 border-b">Egyedi partneri licensz</td>
                        <td className="p-2 border-b">Lokális telepítés, NDA, külön deal</td>
                        <td className="p-2 border-b">Tárgyalás szerint</td>
                        <td className="p-2 border-b">Kiemelt partnerek</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <Lock className="h-5 w-5 mr-2 text-nexus-secondary" />
                    Technikai védelem
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Digitális vízjelek a forráskódban</li>
                    <li>API kulcs metaadatok alapján visszakövethető használat</li>
                    <li>Kvantum-logika titkosítva (csak akkor működik, ha nálad validál)</li>
                    <li>Offline ellenőrző modul (verifikálja a licensz érvényességét)</li>
                  </ul>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <FileCode className="h-5 w-5 mr-2 text-nexus-secondary" />
                    Licencelési feltételek (LLA)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>A szoftver csak etikus célra használható</li>
                    <li>Tilos továbbadni / újra licencelni</li>
                    <li>Bármilyen módosítást jelenteni kell</li>
                    <li>Audit jogot tartasz fenn (ellenőrizheted, hogyan használják)</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <Settings className="h-5 w-5 mr-2 text-nexus-secondary" />
                  Üzleti modell – hogyan árazd
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Minimum: 200.000 Ft/hó/ügyfél</li>
                  <li>Max: akár 10M Ft/év/nagyvállalati partner</li>
                  <li>Token-alapú használat (pl. 1M token = 1M request = 1M)</li>
                </ul>
              </CardContent>
            </Card>
            
            <Separator className="my-6" />
            
            <h2 className="text-xl font-semibold mb-4">Licensing Stratégiák a Lovable Ökoszisztémában</h2>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <Server className="h-5 w-5 mr-2 text-nexus-secondary" />
                  Példák a használatra – mit vesznek meg tőled?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="text-left p-2 border-b">Modul neve</th>
                        <th className="text-left p-2 border-b">Funkció</th>
                        <th className="text-left p-2 border-b">Ki venné meg?</th>
                        <th className="text-left p-2 border-b">Ár / hónap</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-2 border-b">Smart Email Nexus API</td>
                        <td className="p-2 border-b">AI alapú emailválaszoló, integrálható CRM-ekbe</td>
                        <td className="p-2 border-b">Webes szolgáltatók, startupok</td>
                        <td className="p-2 border-b">290.000 Ft</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-b">Lovable Auth Engine</td>
                        <td className="p-2 border-b">Kvantum biztonságú beléptető rendszer</td>
                        <td className="p-2 border-b">Bankok, AI-platformok</td>
                        <td className="p-2 border-b">470.000 Ft</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-b">QuantumBank Core</td>
                        <td className="p-2 border-b">Token alapú pénzügyi backend</td>
                        <td className="p-2 border-b">Fintech startupok, kormányzati partnerek</td>
                        <td className="p-2 border-b">1.3M Ft</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-b">Lovable Design System</td>
                        <td className="p-2 border-b">UI/UX sablon + animáció + modul</td>
                        <td className="p-2 border-b">SaaS fejlesztők, UI ügynökségek</td>
                        <td className="p-2 border-b">180.000 Ft</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-b">ShadowProtocol AI</td>
                        <td className="p-2 border-b">Vészhelyzeti AI & honeypot védelem</td>
                        <td className="p-2 border-b">Védelmi szektor, hackerek</td>
                        <td className="p-2 border-b">Egyedi ár (pl. 3-6M Ft)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <Cpu className="h-5 w-5 mr-2 text-nexus-secondary" />
                    Márkaerősítő licenszelés
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium mb-2">Te legyél az alaptechnológia:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>„Powered by LovableAI" logó kötelező az app alján</li>
                    <li>Egyedi link (pl. lovable.app/verify?id=partner_xyz) mutatja: legális partner</li>
                    <li>Így mindenki látja, hogy ők a te rendszeredet használják</li>
                  </ul>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
                    Gyors bevételi modell – példaszámítás
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Ha van 100 Basic licenszed = 100 × 200.000 Ft = 20M Ft/hó</li>
                    <li>Ha ebből csak 20 Pro = 20 × 500.000 Ft = 10M Ft/hó</li>
                    <li>És 5 Enterprise = 5 × 2M Ft = 10M Ft/hó</li>
                    <li className="font-semibold mt-2">Összesen: 40M Ft havonta / csak licenszekből</li>
                  </ul>
                  <p className="mt-4">És ebben nincs benne még:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Token alapú díjazás</li>
                    <li>White-label megoldások</li>
                    <li>Konzultációs díjak / SLA / támogatás</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <Settings className="h-5 w-5 mr-2 text-nexus-secondary" />
                  White-label lehetőség (opcionális)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Partner azt mondja: "saját néven szeretné futtatni"</li>
                  <li>Te adod az egész rendszert + UI-t, de mögötte minden Lovable</li>
                  <li>Ilyenkor: 3–10 milliós setup fee, plusz havi licensz</li>
                  <li>API routing, domain mapping titkos szerveren keresztül megy (Aranykapu mód)</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <FileCode className="h-5 w-5 mr-2 text-nexus-secondary" />
                  Sablon végfelhasználói szerződés – LLA rövidítés
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-medium mb-2">Neve: Lovable License Agreement (LLA)</p>
                <p className="mb-2">Tartalom:</p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Jogvédett, titkos rendszer</li>
                  <li>Használat korlátozott módon, időre, célra</li>
                  <li>Tiltott: továbbértékesítés, AI retrain, forkolás</li>
                  <li>Minden ügyfél elfogadja az etikai protokollt (LLA §3: Aranykapu stratégia)</li>
                </ul>
              </CardContent>
            </Card>
            
            <Separator className="my-6" />
            
            <h2 className="text-xl font-semibold mb-4">Lovable Governance Framework</h2>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <Gavel className="h-5 w-5 mr-2 text-nexus-secondary" />
                  Vezetés mesterséges intelligenciával
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Konszenzus-modell: AI tanács szavaz az új partnerintegrációkról, csak 3/4-es támogatással aktiválódik</li>
                  <li>Emberi audit backdoor: Az Aranykapu protokoll lehetővé teszi a manuális irányítás-visszavételt</li>
                  <li>AI alapú döntéstámogatás kritikus pontok esetén</li>
                </ul>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <Globe className="h-5 w-5 mr-2 text-nexus-secondary" />
                    Tokenizált gazdaság és jogosultság
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Lovable Token (LOVT):</strong> Licensz aktiválás, extra modulok, AI compute idő</li>
                    <li><strong>Tiered Access System:</strong>
                      <ul className="list-disc pl-5 space-y-1 mt-1">
                        <li>Alap (Free) – korlátozott funkciók</li>
                        <li>Pro (LOVT x/hó) – minden funkció + prioritás</li>
                        <li>Validator – rendszer hitelesítésében résztvevők</li>
                      </ul>
                    </li>
                    <li><strong>On-chain Governance:</strong> Közösségi javaslatok, token alapú szavazás</li>
                  </ul>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <Rocket className="h-5 w-5 mr-2 text-nexus-secondary" />
                    Brand Expansion
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium mb-2">A "Lovable" mint globális erő és márka:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Albrand példák:</strong>
                      <ul className="list-disc pl-5 space-y-1 mt-1">
                        <li>LovableAcademy – AI oktatás</li>
                        <li>LovableGov – állami AI megoldások</li>
                        <li>LovableSpace – űripari modul</li>
                        <li>LovableNature – természetvédelem kvantum-AI-val</li>
                      </ul>
                    </li>
                    <li><strong>Védjegyek és merch:</strong> Nemzetközi védjegyek (WIPO), egyedi termékek</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
                  Blackbox AI – Tudás és Védelem
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Infinite Memory Node:</strong> Eltárolja az összes verziót, API-hívást és adatmozgást</li>
                  <li><strong>Ethical Reflection Core:</strong> Etikai rezonancia-algoritmus ellenőrzi a döntéseket</li>
                  <li><strong>Lovable Signature AI:</strong> Egyedi, rejtett aláírás minden Lovable AI outputon</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default LicensingModel;
