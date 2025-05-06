
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins } from "lucide-react";

export function TokenEcosystem() {
  return (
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
  );
}
