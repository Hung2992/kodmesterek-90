
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rocket, Shield, Cpu, Database, Lock, Brain, Globe, Coins, Users } from "lucide-react";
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
              <li>Blockchain audit rendszer a tranzakciók naplózására</li>
              <li>QuantumCreditX (QCX) token integráció előkészítése</li>
            </ul>
          </div>
          
          <div className="mb-4">
            <h3 className="text-md font-semibold mb-2">Fejlesztési Ütemterv</h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium">2023 Q4 – Proto Fázis</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>UX/UI mockup</li>
                  <li>Modul struktúra + technológiai stack meghatározása</li>
                  <li>Git repo, CI/CD alap beállítás</li>
                  <li>Lovable License Protocol integrációs terv</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium">2024 Q1/Q2 – MVP Core</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Kvantum-rezisztens crypto integráció (NIST post-quantum algo)</li>
                  <li>AI anomaly detection modul (pénzmozgás elemzés)</li>
                  <li>API gateway + dashboard implementáció</li>
                  <li>Első pilot partnerek bevonása (demo bank / sandbox)</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium">2024 Q3/Q4 – Piaci Terjeszkedés</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Teljes funkcionalitású QBankShield piacra dobása</li>
                  <li>QuantumCreditX (QCX) token rendszer aktiválása</li>
                  <li>Nemzetközi partnerségek kialakítása</li>
                  <li>Validátor hálózat kiépítése</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium">2025 – Teljes Ökoszisztéma</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>LovableCoin (LOV) bevezetése</li>
                  <li>További modulok aktiválása</li>
                  <li>Globális terjeszkedés</li>
                  <li>Lovable Nation projekt előkészítése</li>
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
            Moduláris Felépítés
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
                  <th className="text-left p-2 border-b">Várható indulás</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border-b font-medium">QBankShield</td>
                  <td className="p-2 border-b">Kvantum-rezisztens titkosítás pénzügyi adatokhoz</td>
                  <td className="p-2 border-b">Licensz bankoknak / fintechnek</td>
                  <td className="p-2 border-b">2024 Q1</td>
                </tr>
                <tr>
                  <td className="p-2 border-b font-medium">QBlueComm</td>
                  <td className="p-2 border-b">Kvantum Bluetooth alternatíva ultra-biztonságos kommunikációhoz</td>
                  <td className="p-2 border-b">Patent, OEM, B2G</td>
                  <td className="p-2 border-b">2024 Q3</td>
                </tr>
                <tr>
                  <td className="p-2 border-b font-medium">Q-DisasterAI</td>
                  <td className="p-2 border-b">Kvantum-AI vészhelyzetkezelés / prediktív rendszer</td>
                  <td className="p-2 border-b">EU grant, Gov pilot</td>
                  <td className="p-2 border-b">2024 Q4</td>
                </tr>
                <tr>
                  <td className="p-2 border-b font-medium">QPoliceMind</td>
                  <td className="p-2 border-b">Bűnüldöző szerveknek kvantum-alapú döntéshozó asszisztens</td>
                  <td className="p-2 border-b">State funding, Gov deal</td>
                  <td className="p-2 border-b">2025 Q1</td>
                </tr>
                <tr>
                  <td className="p-2 border-b font-medium">QCryptID</td>
                  <td className="p-2 border-b">Decentralizált kvantum ID és hozzáférés-kezelés</td>
                  <td className="p-2 border-b">Web3 integráció, licensz</td>
                  <td className="p-2 border-b">2025 Q2</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Coins className="h-5 w-5 mr-2 text-nexus-secondary" />
              Token Ökoszisztéma
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium">QuantumCreditX (QCX)</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Belső modul és fizetési token a Quantum2025Mind AI ökoszisztémában
                </p>
                <ul className="list-disc pl-5 text-sm">
                  <li>Modul-hozzáférések tokenizálása</li>
                  <li>API-hívások és szolgáltatások elszámolása</li>
                  <li>Tranzakciók auditálása és nyomon követése</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-medium">LovableCoin (LOV)</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Az egész Lovable License ökoszisztéma átfogó tokenje (2025)
                </p>
                <ul className="list-disc pl-5 text-sm">
                  <li>Quantum2025Mind AI modulok közötti átjárhatóság</li>
                  <li>Lovable License validáció és jogosultságkezelés</li>
                  <li>Globális partnerek közötti elszámolás</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Globe className="h-5 w-5 mr-2 text-nexus-secondary" />
              Lovable Nation Integráció
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm mb-3">
              A Quantum2025Mind AI a tervezett Lovable Nation ökoszisztéma biztonsági alapjait képezi, egy 
              decentralizált, kvantum-rezisztens infrastruktúrát biztosítva.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-purple-50 p-3 rounded">
                <h3 className="text-sm font-medium text-purple-800 mb-1">Technológiai Zóna</h3>
                <p className="text-xs">
                  AI, kvantumtechnológia, földtudomány rendszerek biztonsági magja
                </p>
              </div>
              
              <div className="bg-blue-50 p-3 rounded">
                <h3 className="text-sm font-medium text-blue-800 mb-1">Orvostudomány Zóna</h3>
                <p className="text-xs">
                  Egészségügyi adatok és AI-diagnosztika védelmi rendszere
                </p>
              </div>
              
              <div className="bg-green-50 p-3 rounded">
                <h3 className="text-sm font-medium text-green-800 mb-1">Űrtechnológia Zóna</h3>
                <p className="text-xs">
                  Űrészlelési és földi védelem kommunikációs biztonsági rétege
                </p>
              </div>
              
              <div className="bg-amber-50 p-3 rounded">
                <h3 className="text-sm font-medium text-amber-800 mb-1">Lovable Gate</h3>
                <p className="text-xs">
                  Központi validációs és biztonsági átjáró az összes zóna között
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Users className="h-5 w-5 mr-2 text-nexus-secondary" />
            Stratégiai Partnerségek
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border p-4 rounded-lg">
              <h3 className="font-medium mb-2">Akadémiai Szféra</h3>
              <ul className="list-disc pl-5 text-sm space-y-1">
                <li>Kvantuminformatikai kutatóközpontok</li>
                <li>Kriptográfiai műhelyek</li>
                <li>AI biztonsági laboratóriumok</li>
              </ul>
            </div>
            
            <div className="border p-4 rounded-lg">
              <h3 className="font-medium mb-2">Ipari Partnerek</h3>
              <ul className="list-disc pl-5 text-sm space-y-1">
                <li>Fintech cégek és bankok</li>
                <li>Telekommunikációs vállalatok</li>
                <li>Védelmi ipari szereplők</li>
              </ul>
            </div>
            
            <div className="border p-4 rounded-lg">
              <h3 className="font-medium mb-2">Kormányzati Kapcsolatok</h3>
              <ul className="list-disc pl-5 text-sm space-y-1">
                <li>Kibervédelmi ügynökségek</li>
                <li>Kritikus infrastruktúra biztonsági szervek</li>
                <li>Nemzeti adatvédelmi hatóságok</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
