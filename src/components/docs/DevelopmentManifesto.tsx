
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

/**
 * DevelopmentManifesto komponens - A fejlesztési küldetést és alapelveket dokumentáló komponens
 */
export const DevelopmentManifesto = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Development Manifesto</CardTitle>
        <CardDescription>Our development philosophy and core principles</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="mb-4">
          <h3 className="text-xl font-semibold text-primary mb-2">Küldetés:</h3>
          <p className="text-lg italic">„Nem csak szoftvert írunk. Rendszert építünk, ami jövőt teremt."</p>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-xl font-semibold mb-4">Alapelveink</h3>
          <ul className="space-y-3">
            <li className="flex gap-2">
              <span className="font-semibold">Egyszerűség &gt; Bonyolultság</span> – 
              <span className="text-muted-foreground">A legjobb kód az, amit bárki megérthet.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">Komponensalapú gondolkodás</span> – 
              <span className="text-muted-foreground">A UI és a logika újrahasználható, jól izolált elemekből épül fel.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">Dokumentált logika = hosszú távú siker</span> – 
              <span className="text-muted-foreground">Amit nem dokumentálunk, az elveszik.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">Tesztelés = bizalom</span> – 
              <span className="text-muted-foreground">Minden változtatás érték, amit validálni kell.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">Automatizálás = hatékonyság</span> – 
              <span className="text-muted-foreground">Amit lehet, azt CI/CD-ben kezelünk.</span>
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
