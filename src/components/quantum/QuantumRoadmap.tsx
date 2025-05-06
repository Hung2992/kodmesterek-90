import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rocket, Shield, Cpu, Database, Lock, Brain, Globe, Coins, Users } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function QuantumRoadmap() {
  const [view, setView] = useState<'default' | 'technical'>('default');

  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Quantum2025Mind AI Roadmap</h2>
      
      <Tabs defaultValue="default" className="mb-6" onValueChange={(value) => setView(value as 'default' | 'technical')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="default">Standard View</TabsTrigger>
          <TabsTrigger value="technical">Technical View (20 Steps)</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {view === 'default' ? (
        <>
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
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <Rocket className="h-5 w-5 mr-2 text-blue-600" />
                Quantum2025Mind AI MVP Development - 20 Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <h3 className="font-medium text-lg mb-3 text-blue-800">1. Product Strategy and MVP Goals</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h4 className="font-medium mb-2 text-blue-700 flex items-center">
                      <span className="bg-blue-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">1</span>
                      Feature Prioritization
                    </h4>
                    <p className="text-sm">
                      Select primary modules for MVP development: QBankShield, tokenized transactions, subscription system.
                    </p>
                    <Badge className="mt-2 bg-blue-200 text-blue-800">Q2 2024</Badge>
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h4 className="font-medium mb-2 text-blue-700 flex items-center">
                      <span className="bg-blue-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">2</span>
                      Target Audience Definition
                    </h4>
                    <p className="text-sm">
                      Define who the MVP is for: investor demos, pilot customers, or sandbox demonstrations.
                    </p>
                    <Badge className="mt-2 bg-blue-200 text-blue-800">Q2 2024</Badge>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium text-lg mb-3 text-purple-800">2. Core Technology Selection</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                    <h4 className="font-medium mb-2 text-purple-700 flex items-center">
                      <span className="bg-purple-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">3</span>
                      Backend Tech Stack
                    </h4>
                    <p className="text-sm">
                      Node.js, Python, or Go for smart contract API integration and backend services.
                    </p>
                    <Badge className="mt-2 bg-purple-200 text-purple-800">Q2 2024</Badge>
                  </div>
                  
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                    <h4 className="font-medium mb-2 text-purple-700 flex items-center">
                      <span className="bg-purple-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">4</span>
                      Frontend Framework
                    </h4>
                    <p className="text-sm">
                      React, Next.js, or Vue.js for the user interface and dashboard development.
                    </p>
                    <Badge className="mt-2 bg-purple-200 text-purple-800">Q2 2024</Badge>
                  </div>
                  
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                    <h4 className="font-medium mb-2 text-purple-700 flex items-center">
                      <span className="bg-purple-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">5</span>
                      Blockchain Selection
                    </h4>
                    <p className="text-sm">
                      Ethereum testnet (Sepolia/Goerli), Polygon, or BNB Chain for smart contracts.
                    </p>
                    <Badge className="mt-2 bg-purple-200 text-purple-800">Q2 2024</Badge>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium text-lg mb-3 text-green-800">3. Architecture and Data Model</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                    <h4 className="font-medium mb-2 text-green-700 flex items-center">
                      <span className="bg-green-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">6</span>
                      Database Structure
                    </h4>
                    <p className="text-sm">
                      Schema design for users, subscriptions, transactions, tokens, and legal modules.
                    </p>
                    <Badge className="mt-2 bg-green-200 text-green-800">Q2-Q3 2024</Badge>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                    <h4 className="font-medium mb-2 text-green-700 flex items-center">
                      <span className="bg-green-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">7</span>
                      API Specification
                    </h4>
                    <p className="text-sm">
                      REST or GraphQL interfaces for each service component and data access layer.
                    </p>
                    <Badge className="mt-2 bg-green-200 text-green-800">Q2-Q3 2024</Badge>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                    <h4 className="font-medium mb-2 text-green-700 flex items-center">
                      <span className="bg-green-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">8</span>
                      Smart Contract Designs
                    </h4>
                    <p className="text-sm">
                      Solidity contracts for tokens, audit logs, and subscription management.
                    </p>
                    <Badge className="mt-2 bg-green-200 text-green-800">Q3 2024</Badge>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium text-lg mb-3 text-amber-800">4. Modular MVP Components</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                    <h4 className="font-medium mb-2 text-amber-700 flex items-center">
                      <span className="bg-amber-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">9</span>
                      Authentication System
                    </h4>
                    <p className="text-sm">
                      Two-factor, email-based or wallet-based authentication for secure access.
                    </p>
                    <Badge className="mt-2 bg-amber-200 text-amber-800">Q3 2024</Badge>
                  </div>
                  
                  <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                    <h4 className="font-medium mb-2 text-amber-700 flex items-center">
                      <span className="bg-amber-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">10</span>
                      Token Transaction Handler
                    </h4>
                    <p className="text-sm">
                      Default smart contract triggered from the frontend for token operations.
                    </p>
                    <Badge className="mt-2 bg-amber-200 text-amber-800">Q3 2024</Badge>
                  </div>
                  
                  <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                    <h4 className="font-medium mb-2 text-amber-700 flex items-center">
                      <span className="bg-amber-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">11</span>
                      SaaS Subscription Module
                    </h4>
                    <p className="text-sm">
                      Package selection and plan activation with flexible payment options.
                    </p>
                    <Badge className="mt-2 bg-amber-200 text-amber-800">Q3 2024</Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                    <h4 className="font-medium mb-2 text-amber-700 flex items-center">
                      <span className="bg-amber-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">12</span>
                      Admin Dashboard
                    </h4>
                    <p className="text-sm">
                      Statistics tracking for customers, revenue, churn rates, and platform usage.
                    </p>
                    <Badge className="mt-2 bg-amber-200 text-amber-800">Q3 2024</Badge>
                  </div>
                  
                  <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                    <h4 className="font-medium mb-2 text-amber-700 flex items-center">
                      <span className="bg-amber-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">13</span>
                      Audit Service Demo
                    </h4>
                    <p className="text-sm">
                      File analysis, encrypted storage, and blockchain-based verification.
                    </p>
                    <Badge className="mt-2 bg-amber-200 text-amber-800">Q3-Q4 2024</Badge>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium text-lg mb-3 text-red-800">5. Security and Compliance</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                    <h4 className="font-medium mb-2 text-red-700 flex items-center">
                      <span className="bg-red-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">14</span>
                      Permission Management
                    </h4>
                    <p className="text-sm">
                      Role-based access control for admin, customer, and partner access levels.
                    </p>
                    <Badge className="mt-2 bg-red-200 text-red-800">Q3-Q4 2024</Badge>
                  </div>
                  
                  <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                    <h4 className="font-medium mb-2 text-red-700 flex items-center">
                      <span className="bg-red-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">15</span>
                      Encryption Layer
                    </h4>
                    <p className="text-sm">
                      RSA or quantum-resistant hash algorithms for secure file and data storage.
                    </p>
                    <Badge className="mt-2 bg-red-200 text-red-800">Q4 2024</Badge>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium text-lg mb-3 text-indigo-800">6. Visualization and Display</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                    <h4 className="font-medium mb-2 text-indigo-700 flex items-center">
                      <span className="bg-indigo-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">16</span>
                      Subscriber Charts
                    </h4>
                    <p className="text-sm">
                      Chart.js or Recharts integration for data visualization and analytics.
                    </p>
                    <Badge className="mt-2 bg-indigo-200 text-indigo-800">Q4 2024</Badge>
                  </div>
                  
                  <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                    <h4 className="font-medium mb-2 text-indigo-700 flex items-center">
                      <span className="bg-indigo-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">17</span>
                      Token Trading Visualization
                    </h4>
                    <p className="text-sm">
                      Interactive charts for rates, volume, and market activity metrics.
                    </p>
                    <Badge className="mt-2 bg-indigo-200 text-indigo-800">Q4 2024</Badge>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium text-lg mb-3 text-cyan-800">7. Testing and Deployment</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-100">
                    <h4 className="font-medium mb-2 text-cyan-700 flex items-center">
                      <span className="bg-cyan-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">18</span>
                      Test Environment
                    </h4>
                    <p className="text-sm">
                      Local and staging servers using Vercel, Heroku, or AWS infrastructure.
                    </p>
                    <Badge className="mt-2 bg-cyan-200 text-cyan-800">Q4 2024</Badge>
                  </div>
                  
                  <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-100">
                    <h4 className="font-medium mb-2 text-cyan-700 flex items-center">
                      <span className="bg-cyan-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">19</span>
                      Alpha Tester Selection
                    </h4>
                    <p className="text-sm">
                      3-5 trusted testers for initial feedback and validation of the MVP.
                    </p>
                    <Badge className="mt-2 bg-cyan-200 text-cyan-800">Q4 2024</Badge>
                  </div>
                  
                  <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-100">
                    <h4 className="font-medium mb-2 text-cyan-700 flex items-center">
                      <span className="bg-cyan-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">20</span>
                      Demo Presentation
                    </h4>
                    <p className="text-sm">
                      Pitch deck with live demonstration integration (Figma/Notion + frontend).
                    </p>
                    <Badge className="mt-2 bg-cyan-200 text-cyan-800">Q1 2025</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <Database className="h-5 w-5 mr-2 text-blue-600" />
                Integration Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <div className="absolute left-4 top-0 h-full w-0.5 bg-blue-200"></div>
                <div className="space-y-8 relative">
                  <div className="relative pl-10">
                    <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white">Q2</div>
                    <div>
                      <h3 className="font-medium text-blue-800">Q2 2024 - Foundation Phase</h3>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                          MVP planning and requirements definition
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                          Technology stack selection and architecture design
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                          Initial database schema design
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="relative pl-10">
                    <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white">Q3</div>
                    <div>
                      <h3 className="font-medium text-purple-800">Q3 2024 - Core Development</h3>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                          Smart contract development and testing
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                          Frontend dashboard implementation
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                          Authentication and subscription modules
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                          Token management system
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="relative pl-10">
                    <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white">Q4</div>
                    <div>
                      <h3 className="font-medium text-green-800">Q4 2024 - MVP Launch</h3>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                          Security and compliance features
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                          Data visualization and charts
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                          Alpha testing and feedback collection
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="relative pl-10">
                    <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white">Q1</div>
                    <div>
                      <h3 className="font-medium text-amber-800">Q1 2025 - Market Introduction</h3>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-amber-500 mr-2"></div>
                          Demo presentations for investors
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-amber-500 mr-2"></div>
                          First pilot with selected financial institutions
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-amber-500 mr-2"></div>
                          Token pre-sale preparations
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
