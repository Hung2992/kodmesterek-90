
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe } from "lucide-react";

export function LovableNationIntegration() {
  return (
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
  );
}
