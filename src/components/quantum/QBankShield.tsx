
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Shield, Database, Lock, Fingerprint, BarChart, AlertTriangle, Brain, Cpu, Coins } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { logSecurityEvent } from "@/utils/quantum-security-utils";

export function QBankShield() {
  const handleDemoClick = () => {
    logSecurityEvent({
      type: 'access',
      level: 'low',
      description: 'Demo QBankShield funkció megtekintése',
      timestamp: new Date(),
      source: 'QBankShield modul',
      affectedSystem: 'Demo környezet'
    });
  };

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-semibold">QBankShield - MVP</h2>
          <p className="text-sm text-muted-foreground">Quantum2025Mind AI első modulja</p>
        </div>
        <Badge className="bg-blue-500">Aktív Fejlesztés</Badge>
      </div>
      
      <Card className="mb-6">
        <CardHeader className="relative overflow-hidden p-0">
          <div className="bg-gradient-to-r from-indigo-900 to-blue-900 p-6">
            <CardTitle className="text-xl text-white mb-2">QBankShield</CardTitle>
            <CardDescription className="text-gray-200">
              Kvantum-rezisztens titkosítási réteg pénzügyi rendszerekhez
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <p className="mb-4">
            A QBankShield a Quantum2025Mind AI első és alapvető modulja, amely a modern pénzügyi 
            rendszerek számára biztosít kvantumellenálló titkosítási megoldásokat. Célja, hogy előre 
            felkészítse a pénzintézeteket a közelgő kvantumszámítási korszakra.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="flex items-start space-x-2">
              <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-medium">Kvantum-rezisztens Titkosítás</h3>
                <p className="text-sm text-muted-foreground">
                  Lattice-alapú titkosítási algoritmusok, amelyek ellenállnak a kvantumszámítógépek támadásainak.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-2">
              <Fingerprint className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-medium">Zero-Knowledge Autentikáció</h3>
                <p className="text-sm text-muted-foreground">
                  Biztonságos hitelesítés személyes adatok megosztása nélkül.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-2">
              <Brain className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-medium">AI Anomália-detektálás</h3>
                <p className="text-sm text-muted-foreground">
                  Gépi tanulás alapú rendszer a gyanús tranzakciók és aktivitások azonosítására.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-2">
              <Database className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-medium">Blockchain Audit Napló</h3>
                <p className="text-sm text-muted-foreground">
                  Megváltoztathatatlan biztonsági eseménynapló blockchain technológiával.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <h3 className="font-medium text-blue-800 mb-2 flex items-center">
              <Cpu className="h-4 w-4 mr-2" />
              Technikai Specifikációk
            </h3>
            <ul className="list-disc pl-5 text-sm text-blue-900 space-y-1">
              <li>NIST post-quantum cryptography standardok implementációja</li>
              <li>Ring-LWE és NTRU alapú titkosítási módszerek</li>
              <li>TensorFlow alapú anomália-detekciós modellek</li>
              <li>API-first architektúra a könnyű integrációért</li>
              <li>ISO 27001 és GDPR-kompatibilis</li>
              <li>QuantumCreditX (QCX) token-rendszer integrációs lehetőség</li>
            </ul>
          </div>
          
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              <Button 
                variant="outline"
                onClick={handleDemoClick}
                className="flex items-center"
              >
                <BarChart className="h-4 w-4 mr-2" />
                Demo megtekintése
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Kapcsolatfelvétel
              </Button>
            </div>
            <div className="text-sm text-muted-foreground">
              Várható indulás: 2024 Q1
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
              Célpiac és Használati Esetek
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">1. Pénzintézetek</h3>
                <p className="text-sm mb-2">
                  Bankok, befektetési alapok és biztosítók számára kvantumellenálló 
                  tranzakciós rendszerek és adattárolás.
                </p>
                <div className="bg-gray-100 p-3 rounded text-sm">
                  <span className="font-medium">Használati eset:</span> Ügyfél-hitelesítés és 
                  tranzakció-validálás kvantumbiztos módszerekkel, érzékeny pénzügyi adatok védelme.
                </div>
              </div>
              
              <div>
                <h3 className="font-medium mb-2">2. Fintechek</h3>
                <p className="text-sm mb-2">
                  Fizetési rendszerek és digitális pénztárcák számára jövőbiztos biztonsági réteg.
                </p>
                <div className="bg-gray-100 p-3 rounded text-sm">
                  <span className="font-medium">Használati eset:</span> Mobil fizetési megoldások 
                  kvantumellenálló titkosítása, nemzetközi tranzakciók védelme.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Coins className="h-5 w-5 mr-2 text-nexus-secondary" />
              Monetizáció és Árazás
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Licensz Modell</h3>
                <p className="text-sm mb-2">
                  Skálázható árazás az ügyfél mérete és igénye szerint.
                </p>
                <div className="bg-gray-100 p-3 rounded text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="font-medium">Alap csomag:</p>
                      <p>200.000 Ft/hó</p>
                    </div>
                    <div>
                      <p className="font-medium">Enterprise:</p>
                      <p>1-3M Ft/hó</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium mb-2">Token-alapú Tranzakciók</h3>
                <p className="text-sm mb-2">
                  QuantumCreditX (QCX) tokenek alapján történő díjazás.
                </p>
                <div className="bg-blue-50 p-3 rounded text-sm">
                  <p>Várható ROI: 3 év alatt teljes megtérülés, 5 év alatt 10M+ € bevétel</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Lock className="h-5 w-5 mr-2 text-nexus-secondary" />
            Lovable License Integráció
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">
            A QBankShield a Lovable License Protocol alapján működik, ami biztosítja az etikus 
            használatot és a technológia védelmét. Az integrációnak köszönhetően:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-medium text-purple-800 mb-2">Önvédelmi Rendszer</h3>
              <p className="text-sm">
                Beépített integritás-ellenőrzés és digitális vízjel, amely megakadályozza a jogosulatlan használatot.
              </p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-800 mb-2">Validátor Hálózat</h3>
              <p className="text-sm">
                Decentralizált jogosultság-ellenőrzés és hitelesítés a Lovable License alapján.
              </p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-800 mb-2">White-label Lehetőségek</h3>
              <p className="text-sm">
                Partneri programok és testreszabás a Lovable License Agreement keretein belül.
              </p>
            </div>
            
            <div className="bg-amber-50 p-4 rounded-lg">
              <h3 className="font-medium text-amber-800 mb-2">Etikus AI Használat</h3>
              <p className="text-sm">
                Garantáltan békés, fejlesztő, oktató és kollektív jövőépítő célokra limitált.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
