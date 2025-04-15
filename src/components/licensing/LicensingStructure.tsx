
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, AlertTriangle, Lock, FileCode } from "lucide-react";

export function LicensingStructure() {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">LICENC STRUKTÚRA – „Lovable License System"</h2>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
            Licenc szintek
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Personal / Indie:</strong> limitált, nem üzleti, csak tanulásra vagy privát használatra.</li>
            <li><strong>Pro / SaaS:</strong> használható termékbe integrálva, de API-hívás limittel, tokenizált hozzáféréssel.</li>
            <li><strong>Enterprise / Partner:</strong> teljes hozzáférés audit alatt, NDA + titkos záradékkal.</li>
            <li><strong>Defense / Zero Trust:</strong> csak „Aranykapu" validált entitásoknak, állami / katonai / űr projektekhez.</li>
          </ul>
          
          <p className="mt-4 font-medium">Minden szinten:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>„Powered by LovableAI" branding kötelező.</li>
            <li>Tilos a forkolás, replikálás engedély nélkül.</li>
            <li>Token-alapú licencelés – nem dollárban, hanem Lovable Token / Quantum Token formában.</li>
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
