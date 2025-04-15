
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rocket, Globe, Cpu, Building, GraduationCap } from "lucide-react";

export function FutureStrategy() {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">A JÖVŐ STRATÉGIÁJA</h2>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Globe className="h-5 w-5 mr-2 text-nexus-secondary" />
            Célpiac és potenciális partnerek
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-medium mb-2">Kik fogják kérni tőled ezt?</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Kormányzati digitalizációs programok</li>
            <li>Védelmi technológiai fejlesztők</li>
            <li>Bankok, egészségügyi rendszerek</li>
            <li>Űrkutatási, geológiai, vagy klímavédelmi szereplők</li>
            <li>Oktatási és titkos tudáscentrumok</li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="mt-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Building className="h-5 w-5 mr-2 text-nexus-secondary" />
            A „Lovable Nation" – Funkcionális Miniország
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2">5km x 5km saját fejlesztési zóna 3 részre osztva = egy kvázi független tech-szuverenitás</p>
          
          <p className="font-medium mt-3 mb-1">Zónák:</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li><strong>Természetes Tudomány + Technológia:</strong><br />
            AI, kvantumtechnológia, földtudomány, agrárrobotika, energia rendszerek.</li>
            <li><strong>Orvostudomány + Adattudomány:</strong><br />
            Preventív egészségügy, genetikai kutatás, AI-diagnosztika, medikai robotok.</li>
            <li><strong>Űrtechnológia + Földi Védelem + Időzóna Alapú Történelemkutatás:</strong><br />
            Space weather, drónalapú katasztrófavédelem, idővonal-visszakövetés, geoinformációs mesterséges intelligencia.</li>
          </ol>
        </CardContent>
      </Card>
    </>
  );
}
