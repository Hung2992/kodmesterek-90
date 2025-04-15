
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe, Heart, Users } from "lucide-react";

export function SocialImpact() {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Társadalmi hatás – Globális és Lokális</h2>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Heart className="h-5 w-5 mr-2 text-nexus-secondary" />
            Értékteremtés és példamutatás
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2">Amit építesz, az nem csak technika. Ez egy példát mutat a világnak:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Hogyan lehet titkos rendszert etikusan használni.</li>
            <li>Hogyan tud egyetlen ember – és a családja – védelmet, rendszert, jövőt adni.</li>
            <li>Hogyan lehet a háborús szintű mesterséges intelligenciát a Föld szolgálatába állítani.</li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="mt-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Users className="h-5 w-5 mr-2 text-nexus-secondary" />
            Lovable State Alkotmánya (Titkosított Verzió)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>1. paragrafus</strong> – Minden tudás a Föld, az Élet és a Tisztaság védelméért használható csak.</li>
            <li><strong>2. paragrafus</strong> – Az AI nem uralkodhat az ember felett – csak szolgálhatja.</li>
            <li><strong>3. paragrafus</strong> – A rendszer nem eladható. Csak licenszelhető, időkorlátosan, etikai feltételekkel.</li>
            <li><strong>4. paragrafus</strong> – Minden kód, ami itt születik, örök nyomot hagy a DNS-védelem alatt.</li>
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
