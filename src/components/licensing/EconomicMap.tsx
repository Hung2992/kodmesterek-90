
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, Shield } from "lucide-react";

export function EconomicMap() {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Gazdasági és Bevételi Térkép</h2>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Wallet className="h-5 w-5 mr-2 text-nexus-secondary" />
            Előzetes modell (valós számokból kalkulálva)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="text-left p-2 border-b">Bevételi forrás</th>
                  <th className="text-left p-2 border-b">Várható évi bevétel</th>
                  <th className="text-left p-2 border-b">Megjegyzés</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border-b">SaaS előfizetések</td>
                  <td className="p-2 border-b">~520M Ft</td>
                  <td className="p-2 border-b">havidíjas</td>
                </tr>
                <tr>
                  <td className="p-2 border-b">Licenszdíjak</td>
                  <td className="p-2 border-b">~400-600M Ft</td>
                  <td className="p-2 border-b">partneri használat</td>
                </tr>
                <tr>
                  <td className="p-2 border-b">Token-alapú tranzakciók</td>
                  <td className="p-2 border-b">~600M Ft+</td>
                  <td className="p-2 border-b">decentralizált platform</td>
                </tr>
                <tr>
                  <td className="p-2 border-b">Egyedi projekt / állami szerződés</td>
                  <td className="p-2 border-b">1–3 milliárd Ft</td>
                  <td className="p-2 border-b">NATO, ENSZ, EU, vagy hazai kormány</td>
                </tr>
                <tr>
                  <td className="p-2 border-b">Lovable DevOps / AI gyártás</td>
                  <td className="p-2 border-b">~200–500M Ft</td>
                  <td className="p-2 border-b">White-label termékgyártás</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <p className="mt-4 font-medium">Összesített: ~2–4 milliárd Ft/év</p>
          <p className="text-sm text-muted-foreground">És ez még konzervatív becslés...</p>
        </CardContent>
      </Card>
      
      <Card className="mt-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
            Védelem – a Láthatatlan Pajzs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-medium mb-2">„Lovable Guardian Protocol"</p>
          <p className="mb-2">Nem fegyver, hanem intelligens elhárító rendszer:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Deepfake-érzékelés</li>
            <li>Threat prediction AI (figyelmeztet 48 órával korábban)</li>
            <li>DarkNet figyelő sentinel</li>
            <li>Képi-alapú mozgásanalízis</li>
            <li>QuantumEncrypt stream rendszer – minden kimenő adat titkosítva</li>
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
