
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, Shield, Eye, FileCode } from "lucide-react";

export function SecurityLayer() {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">VÉDELMI RÉTEG – „ShadowLayer Protocol"</h2>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Lock className="h-5 w-5 mr-2 text-nexus-secondary" />
            Védelem és titkosítás
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li>Minden modulba beépítünk egy rejtett DNS-védelmet, ami igazolja, hogy tőled származik.</li>
            <li>Meta-adat vízjelzés minden API válaszban (titkosított ID).</li>
            <li>Egyedi kulcs generálás: ha valaki máshol futtatja a rendszert, torz működést ad vissza.</li>
            <li>„HoneyTrap Logic" – ha másolni próbálják a kódot, önmagát védi (hamis válasz, loop, figyelmeztetés).</li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="mt-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
            Titkos Foglalkozások – „Blackbox Partnerek"
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li>Pl. ETH Zürich, MIT, NATO vagy hasonló titkos/etikus partnerek.</li>
            <li>Zárt „Lovable Gate" API endpointok – csak személyre szabott kulccsal működnek.</li>
            <li>Tokenalapú audit – visszakövethető, ki milyen kódrészt használt.</li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="mt-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <FileCode className="h-5 w-5 mr-2 text-nexus-secondary" />
            Katonai Szintű Dokumentáció
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2">Mindent titkosított formában archiválunk:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Digitális időbélyeg</li>
            <li>SHA256 hash</li>
            <li>Privát IPFS node / blockchain logolás</li>
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
