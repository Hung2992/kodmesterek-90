
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rocket, Shield, Cpu, Database, Lock, Brain } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export function QuantumRoadmap() {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Quantum2025Mind AI Roadmap</h2>
      
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
            QBankShield - Kvantum-rezisztens Pénzügyi Védelem
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Badge className="bg-blue-500 text-white mb-2">Első Fázis</Badge>
            <h3 className="text-md font-semibold mb-2">MVP Funkciók</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Zero-Knowledge kvantum rezisztens autentikáció</li>
              <li>Adattárolás kvantum-safe titkosítással (lattice alapú)</li>
              <li>AI-alapú anomália detektálás (pénzügyi csalás vagy adatmanipuláció)</li>
            </ul>
          </div>
          
          <div className="mb-4">
            <h3 className="text-md font-semibold mb-2">Fejlesztési Ütemterv</h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium">Fázis 1 – Proto (0-1 hónap)</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>UX/UI mockup</li>
                  <li>Modul struktúra + technológiai stack meghatározása</li>
                  <li>Git repo, CI/CD alap beállítás</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium">Fázis 2 – MVP Core (2-3 hónap)</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Kvantum-rezisztens crypto integráció (NIST post-quantum algo)</li>
                  <li>AI anomaly detection modul (pénzmozgás elemzés)</li>
                  <li>API gateway + dashboard mock</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium">Fázis 3 – Beta teszt (4-5 hónap)</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Pilot partner bevonása (demo bank / sandbox)</li>
                  <li>Visszajelzés, finomítás</li>
                  <li>ICO vagy grant pályázat</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Cpu className="h-5 w-5 mr-2 text-nexus-secondary" />
            MVP Képességek
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-3">
            <li>
              <div className="font-medium">Kvantumellenálló Kriptográfia</div>
              <p className="text-sm text-muted-foreground pl-2">
                1.0 verzió: Kyber alapú titkosítás, biztosítva a hosszú távú adatvédelmet.
                Esetleg egy kezdeti demo: "Kvantumbiztos tranzakció" grafikus megjelenítése.
              </p>
            </li>
            <li>
              <div className="font-medium">Beépített Anomáliadetektálás</div>
              <p className="text-sm text-muted-foreground pl-2">
                Alap mesterséges intelligenciával (gépi tanulás), amely figyeli a tranzakciók 
                mintáit és jelez, ha gyanús tevékenységet észlel.
                Kezdetben rule-based, később AI modellek folyamatosan fejlődnek.
              </p>
            </li>
            <li>
              <div className="font-medium">Blockchain Integráció</div>
              <p className="text-sm text-muted-foreground pl-2">
                Alap tranzakciók és nyilvántartások elosztott rendszeren (csak a kritikus adatok).
              </p>
            </li>
            <li>
              <div className="font-medium">Konzultációs AI Chatbot</div>
              <p className="text-sm text-muted-foreground pl-2">
                "QuantumBank Assistant" – egy egyszerű AI segít a felhasználóknak 
                a biztonsági lehetőségek és tranzakciók világában.
              </p>
            </li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Database className="h-5 w-5 mr-2 text-nexus-secondary" />
            További Modulok
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="text-left p-2 border-b">Modul neve</th>
                  <th className="text-left p-2 border-b">Rövid leírás</th>
                  <th className="text-left p-2 border-b">Monetizációs lehetőség</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border-b">QBlueComm</td>
                  <td className="p-2 border-b">Kvantum Bluetooth alternatíva ultra-biztonságos kommunikációhoz</td>
                  <td className="p-2 border-b">Patent, OEM, B2G</td>
                </tr>
                <tr>
                  <td className="p-2 border-b">Q-DisasterAI</td>
                  <td className="p-2 border-b">Kvantum-AI vészhelyzetkezelés / prediktív rendszer</td>
                  <td className="p-2 border-b">EU grant, Gov pilot</td>
                </tr>
                <tr>
                  <td className="p-2 border-b">QuantumPoliceIntel</td>
                  <td className="p-2 border-b">Bűnüldöző szerveknek kvantum-alapú döntéshozó asszisztens</td>
                  <td className="p-2 border-b">State funding, Gov deal</td>
                </tr>
                <tr>
                  <td className="p-2 border-b">Q-CryptID</td>
                  <td className="p-2 border-b">Decentralizált kvantum ID és hozzáférés-kezelés</td>
                  <td className="p-2 border-b">Web3 integráció, licensz</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Rocket className="h-5 w-5 mr-2 text-nexus-secondary" />
            Monetizálási Stratégiák
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium">Freemium Model</h3>
              <p className="text-sm text-muted-foreground">
                Az alapfunkciók ingyenesek (tranzakciós limitációk), de prémium szolgáltatásokat 
                kínálunk az adatok erősebb védelme, AI konzultáció, és a magasabb tranzakciók esetén.
              </p>
            </div>
            
            <div>
              <h3 className="font-medium">Transaction Fees (Mini)</h3>
              <p className="text-sm text-muted-foreground">
                Mivel az MVP-ben blockchain alapú megoldások is jönnek, alacsony tranzakciós díjak 
                kerülnek alkalmazásra (mivel az adatvédelmet erősen garantáljuk).
              </p>
            </div>
            
            <div>
              <h3 className="font-medium">Enterprise Sales (Custom Solutions)</h3>
              <p className="text-sm text-muted-foreground">
                Piaci igény szerint specializált vállalati megoldások. Az AI+Quantum titkosítási 
                lehetőségek iránti kereslet folyamatosan növekvő, így vállalati integrációra is építhetünk.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
