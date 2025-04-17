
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
  Lock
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
              <li>Kvantumszámítógépek veszélye a jelenlegi titkosításra</li>
              <li>AI adatlopás és privacy megsértés</li>
              <li>Hagyományos biztonsági rendszerek nem skálázhatók</li>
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
              <li>Moduláris kvantum-AI biztonsági ökoszisztéma</li>
              <li>Kvantumrezisztens titkosítás</li>
              <li>AI alapú anomália detektálás</li>
              <li>Zero-knowledge proof autentikáció</li>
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
                <span>AI + mély tanulás a biztonsági mintázatok felismeréséhez</span>
              </div>
              <div className="flex items-center">
                <Lock className="h-4 w-4 mr-2 text-blue-500" />
                <span>Kvantum rezisztens titkosítás (lattice-based)</span>
              </div>
              <div className="flex items-center">
                <Network className="h-4 w-4 mr-2 text-green-500" />
                <span>Decentralizált rendszerek a single-point-of-failure ellen</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <BarChart4 className="h-5 w-5 mr-2 text-nexus-secondary" />
              Piacméret
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-2">Globális cybersecurity + AI market: <span className="font-bold">$500B+</span></p>
            <div className="space-y-2">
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
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-lg font-bold mb-2 mx-auto">NK</div>
                <p className="text-center font-medium">Neved</p>
                <p className="text-center text-xs text-muted-foreground">Vezető & Vízionárius</p>
              </div>
              <div>
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-lg font-bold mb-2 mx-auto">AI</div>
                <p className="text-center font-medium">Tech Team</p>
                <p className="text-center text-xs text-muted-foreground">AI/Quantum Szakértők</p>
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
                <div className="min-w-[80px] font-medium">2024 Q1</div>
                <div>
                  <Badge className="bg-green-500 text-white">Pilot</Badge>
                  <p className="text-sm mt-1">Első teszt partnereknél</p>
                </div>
              </div>
              <div className="flex">
                <div className="min-w-[80px] font-medium">2024 Q3</div>
                <div>
                  <Badge className="bg-purple-500 text-white">Scale</Badge>
                  <p className="text-sm mt-1">Piaci terjeszkedés, további modulok</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <DollarSign className="h-5 w-5 mr-2 text-nexus-secondary" />
              Pénzügyi Terv
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <h3 className="font-medium">Kezdeti befektetés:</h3>
                <p className="text-2xl font-bold">€500,000</p>
                <p className="text-xs text-muted-foreground">MVP fejlesztésre, IP védésre és első pilot projektekre</p>
              </div>
              
              <div>
                <h3 className="font-medium">Megtérülési terv:</h3>
                <ul className="list-disc pl-5 text-sm">
                  <li>2 év: bevétel-pozitív</li>
                  <li>3 év: befektetés teljes megtérülése</li>
                  <li>5 év: €10M+ éves bevétel</li>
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
              <h3 className="font-medium text-blue-700 mb-2">Future-proof</h3>
              <p className="text-sm">Kvantumrezisztens technológiák, amelyek a következő évtizedekben is biztonságot nyújtanak</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-medium text-purple-700 mb-2">Kvantum-ready</h3>
              <p className="text-sm">Felkészülve a kvantumszámítógépek korszakára - előnyben a versenytársakkal szemben</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-700 mb-2">Moduláris skálázás</h3>
              <p className="text-sm">Rugalmas, igény szerint skálázható komponensek - könnyű integráció meglévő rendszerekkel</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
