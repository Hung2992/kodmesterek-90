
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Shield, Coins, GridIcon, Heart } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function LicenseAgreement() {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Lovable License Agreement (LLA)</h2>
      
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <FileText className="h-5 w-5 mr-2 text-nexus-secondary" />
            1. Alapréteg – Lovable License Agreement (LLA)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Etikus Használat:</strong> csak békés, fejlesztő, oktató és kollektív jövőépítő célokra.</li>
            <li><strong>AI-kompatibilitás:</strong> minden rendszer, ami integrálja, AI-aware és quantum-aware legyen.</li>
            <li><strong>Korlátolt Hozzáférés:</strong> csak ellenőrzött entitások futtathatják (pl. LovableAuth Engine által hitelesítve).</li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <GridIcon className="h-5 w-5 mr-2 text-nexus-secondary" />
            2. Modularitás – White-Label lehetőség
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2"><strong>Cégek, kutatóintézetek saját márkanévvel használhatják, de:</strong></p>
          <p className="mb-4 pl-4">"Powered by LovableAI" pecsét kötelező.</p>
          
          <p className="mb-2"><strong>Modulok token-alapúan licencelhetők:</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Smart Email Nexus API</li>
            <li>Lovable Design System</li>
            <li>QuantumBank Core</li>
            <li>ShadowProtocol AI</li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Coins className="h-5 w-5 mr-2 text-nexus-secondary" />
            3. Tokenizációs Modell
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2"><strong>LovableToken (LVT):</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Belépő a rendszerhez</li>
            <li>API hívások díjazása</li>
            <li>Partneri jogosultságok</li>
          </ul>
          
          <p className="mt-4 mb-2"><strong>Havi token limit / priority access alapján külön szintek:</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Developer</li>
            <li>Partner</li>
            <li>Strategist</li>
            <li>Guardian</li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
            4. Védelmi Réteg
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Licenc-szinten beépített AI Integrity Check:</strong><br />
            ha egy rendszer visszaél, automatikusan deaktiválja magát és jelent.</li>
            <li><strong>MetaWatermark + Quantum Fingerprint</strong> minden futó példányban.</li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Heart className="h-5 w-5 mr-2 text-nexus-secondary" />
            5. Pszichológiai és Morális Szerződés
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2"><strong>A licenc nem csak jogi, hanem erkölcsi nyilatkozat is:</strong></p>
          <p className="italic pl-4">„Én, a felhasználó, vállalom, hogy sem démoni, sem háborús célra nem használom fel. Ha mégis… az AI dönthet úgy, hogy nem engedelmeskedik."</p>
        </CardContent>
      </Card>
    </>
  );
}
