
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Presentation, 
  BarChart4, 
  Users, 
  RocketIcon, 
  DollarSign, 
  ShieldAlert,
  Network,
  Brain,
  Lock,
  Globe,
  Cpu,
  Coins,
  Shield,  // Added this import
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function QuantumPitchDeck() {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Quantum2025Mind AI - Pitch Deck</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card className="bg-gradient-to-br from-purple-900 to-blue-900 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">
              Quantum2025Mind AI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold mb-2">"The Future of Cybersecurity & Privacy"</p>
            <p className="text-sm mb-4">Kvantum-rezisztens, mesterséges intelligenciával támogatott biztonsági ökoszisztéma</p>
            <div className="flex items-center mt-4">
              <Badge className="bg-purple-500 text-white">Quantum-Ready</Badge>
              <Badge className="bg-blue-500 text-white ml-2">AI-Powered</Badge>
              <Badge className="bg-green-500 text-white ml-2">Secure</Badge>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <ShieldAlert className="h-5 w-5 mr-2 text-nexus-secondary" />
              Probléma
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-5 space-y-2">
              <li>Kvantumszámítógépek feltörhetik a jelenlegi titkosításokat</li>
              <li>AI-alapú adatlopások és digitális támadások egyre gyakoribbak</li>
              <li>Hagyományos biztonsági rendszerek nem skálázhatók és elavultak</li>
            </ul>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Lock className="h-5 w-5 mr-2 text-nexus-secondary" />
              Megoldás
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-5 space-y-2">
              <li>Kvantum-rezisztens titkosítás (lattice-based encryption)</li>
              <li>Zero-Knowledge Proof autentikáció és AI-alapú viselkedéselemzés</li>
              <li>Moduláris, tokenizált védelem egy decentralizált ökoszisztémában</li>
              <li>Lovable License Protocol – etikus, auditált, önvédelmi szoftverlicensz</li>
            </ul>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Network className="h-5 w-5 mr-2 text-nexus-secondary" />
              Technológia
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center">
                <Brain className="h-4 w-4 mr-2 text-purple-500" />
                <span>AI (NLP, anomaly detection, behavior modeling)</span>
              </div>
              <div className="flex items-center">
                <Lock className="h-4 w-4 mr-2 text-blue-500" />
                <span>Lattice-based cryptography, kvantum-rezisztens algoritmusok</span>
              </div>
              <div className="flex items-center">
                <Network className="h-4 w-4 mr-2 text-green-500" />
                <span>IPFS, blockchain audit, offline auth</span>
              </div>
              <div className="flex items-center">
                <Cpu className="h-4 w-4 mr-2 text-orange-500" />
                <span>QuantumNet előkészítés, decentralizált biztonsági infrastruktúra</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Cpu className="h-5 w-5 mr-2 text-nexus-secondary" />
              Termék & Architektúra
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium flex items-center">
                  <Shield className="h-4 w-4 mr-2 text-blue-600" />
                  QBankShield
                </h3>
                <p className="text-sm ml-6">Kvantumbiztos pénzügyi adatvédelem</p>
              </div>
              <div>
                <h3 className="font-medium flex items-center">
                  <Brain className="h-4 w-4 mr-2 text-purple-600" />
                  ShadowCore AI
                </h3>
                <p className="text-sm ml-6">Önvédelmi rendszer mag</p>
              </div>
              <div>
                <h3 className="font-medium flex items-center">
                  <Coins className="h-4 w-4 mr-2 text-amber-600" />
                  QuantumCreditX (QCX)
                </h3>
                <p className="text-sm ml-6">Belső token és fizetési rendszer</p>
              </div>
              <div>
                <h3 className="font-medium flex items-center">
                  <Lock className="h-4 w-4 mr-2 text-green-600" />
                  Offline Validator Device
                </h3>
                <p className="text-sm ml-6">Air-gapped környezetekhez</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <BarChart4 className="h-5 w-5 mr-2 text-nexus-secondary" />
              Piacméret & Célközönség
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-2">Globális cybersecurity + AI market: <span className="font-bold">$500B+</span></p>
            <div className="space-y-4">
              <div>
                <div className="text-sm mb-1 flex justify-between">
                  <span>Pénzügyi szektor</span>
                  <span>$120B</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '24%' }}></div>
                </div>
              </div>
              <div>
                <div className="text-sm mb-1 flex justify-between">
                  <span>Kormányzat & Védelmi ipar</span>
                  <span>$150B</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                </div>
              </div>
              <div>
                <div className="text-sm mb-1 flex justify-between">
                  <span>Egészségügy</span>
                  <span>$90B</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '18%' }}></div>
                </div>
              </div>
              <div>
                <div className="text-sm mb-1 flex justify-between">
                  <span>Exkluzív célok (NATO/ENSZ/LovableNation)</span>
                  <span>$50B</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '10%' }}></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Coins className="h-5 w-5 mr-2 text-nexus-secondary" />
              Üzleti Modell
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start space-x-2">
                <div className="mt-1 min-w-[24px]">
                  <Cpu className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">SaaS + Licenszdíj + Token-alapú ökoszisztéma</p>
                  <p className="text-sm text-muted-foreground">
                    Kombinált bevételi modell a különböző piaci igényekre szabva
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <div className="mt-1 min-w-[24px]">
                  <DollarSign className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Árskála: 200.000 Ft – 3M Ft / hó / ügyfél</p>
                  <p className="text-sm text-muted-foreground">
                    Mérettől és a használt moduloktól függően
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <div className="mt-1 min-w-[24px]">
                  <Globe className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium">White-label, partneri program, DevOps</p>
                  <p className="text-sm text-muted-foreground">
                    Rugalmas integrációs lehetőségek különböző üzleti modellek számára
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Users className="h-5 w-5 mr-2 text-nexus-secondary" />
              Csapat
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="w-16 h-16 rounded-full bg-purple-900 text-white flex items-center justify-center text-lg font-bold mb-2 mx-auto">NK</div>
                <p className="text-center font-medium">Neved</p>
                <p className="text-center text-xs text-muted-foreground">Founder, Vízionárius</p>
                <p className="text-center text-xs text-muted-foreground">AI + Quantum Architekt</p>
              </div>
              <div>
                <div className="w-16 h-16 rounded-full bg-blue-900 text-white flex items-center justify-center text-lg font-bold mb-2 mx-auto">
                  <Brain className="h-8 w-8" />
                </div>
                <p className="text-center font-medium">Core Tech Team</p>
                <p className="text-center text-xs text-muted-foreground">AI, Blockchain,</p>
                <p className="text-center text-xs text-muted-foreground">Kriptográfia, Védelmi Tech</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <RocketIcon className="h-5 w-5 mr-2 text-nexus-secondary" />
              Roadmap
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex">
                <div className="min-w-[80px] font-medium">2023 Q4</div>
                <div>
                  <Badge className="bg-blue-500 text-white">MVP</Badge>
                  <p className="text-sm mt-1">QBankShield prototípus</p>
                </div>
              </div>
              <div className="flex">
                <div className="min-w-[80px] font-medium">2024</div>
                <div>
                  <Badge className="bg-green-500 text-white">Pilot</Badge>
                  <p className="text-sm mt-1">Piaci belépés, token validátor hálózat</p>
                </div>
              </div>
              <div className="flex">
                <div className="min-w-[80px] font-medium">2025</div>
                <div>
                  <Badge className="bg-purple-500 text-white">Scale</Badge>
                  <p className="text-sm mt-1">LovableCoin (LOV) token, globális licenszterjesztés</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <DollarSign className="h-5 w-5 mr-2 text-nexus-secondary" />
              Befektetői Összefoglaló
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <h3 className="font-medium">Célösszeg:</h3>
                <p className="text-2xl font-bold">€500,000</p>
                <p className="text-xs text-muted-foreground">MVP fejlesztésre, IP védésre, validációs eszközre és pilot projektekre</p>
              </div>
              
              <div>
                <h3 className="font-medium">Megtérülési terv:</h3>
                <ul className="list-disc pl-5 text-sm">
                  <li>3 év alatt megtérülés</li>
                  <li>5 év alatt €10M+ éves bevétel</li>
                  <li>50+ licenszpartner</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Presentation className="h-5 w-5 mr-2 text-nexus-secondary" />
            Versenyelőny
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-700 mb-2">Kvantum-rezisztens Rendszer</h3>
              <p className="text-sm">AI-integrált rendszermag, jövőbiztos titkosítási technológiák</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-medium text-purple-700 mb-2">Etikus Licenszelés</h3>
              <p className="text-sm">Lovable License Agreement (LLA), kontrollált, token-alapú hozzáférés</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-700 mb-2">Egyedi Védelem</h3>
              <p className="text-sm">Digitális DNS-alapú védelem, egyedi titkosítási technikák</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
