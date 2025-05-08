
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useRoadmap } from './RoadmapContext';

export function QBankShieldRoadmap() {
  const { filter } = useRoadmap();
  
  // Determine what content to show based on the filter
  const showPhase1 = filter === 'all' || filter === 'phase1';
  const showPhase2 = filter === 'all' || filter === 'phase2';
  const showPhase3 = filter === 'all' || filter === 'phase3';
  
  return (
    <Card className="mb-6">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Shield className="h-5 w-5 mr-2 text-nexus-secondary" />
          QBankShield - Kvantum-rezisztens Pénzügyi Védelem
        </CardTitle>
      </CardHeader>
      <CardContent>
        {showPhase1 && (
          <div className="mb-4">
            <Badge className="bg-blue-500 text-white mb-2">Első Fázis</Badge>
            <h3 className="text-md font-semibold mb-2">MVP Funkciók</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Zero-Knowledge kvantum rezisztens autentikáció</li>
              <li>Adattárolás kvantum-safe titkosítással (lattice alapú)</li>
              <li>AI-alapú anomália detektálás (pénzügyi csalás vagy adatmanipuláció)</li>
              <li>Blockchain audit rendszer a tranzakciók naplózására</li>
              <li>QuantumCreditX (QCX) token integráció előkészítése</li>
            </ul>
          </div>
        )}
        
        <div className="mb-4">
          <h3 className="text-md font-semibold mb-2">Fejlesztési Ütemterv</h3>
          <div className="space-y-4">
            {showPhase1 && (
              <div>
                <h4 className="font-medium">2023 Q4 – Proto Fázis</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>UX/UI mockup</li>
                  <li>Modul struktúra + technológiai stack meghatározása</li>
                  <li>Git repo, CI/CD alap beállítás</li>
                  <li>Lovable License Protocol integrációs terv</li>
                </ul>
              </div>
            )}
            
            {showPhase1 && (
              <div>
                <h4 className="font-medium">2024 Q1/Q2 – MVP Core</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Kvantum-rezisztens crypto integráció (NIST post-quantum algo)</li>
                  <li>AI anomaly detection modul (pénzmozgás elemzés)</li>
                  <li>API gateway + dashboard implementáció</li>
                  <li>Első pilot partnerek bevonása (demo bank / sandbox)</li>
                </ul>
              </div>
            )}
            
            {showPhase2 && (
              <div>
                <h4 className="font-medium">2024 Q3/Q4 – Piaci Terjeszkedés</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Teljes funkcionalitású QBankShield piacra dobása</li>
                  <li>QuantumCreditX (QCX) token rendszer aktiválása</li>
                  <li>Nemzetközi partnerségek kialakítása</li>
                  <li>Validátor hálózat kiépítése</li>
                </ul>
              </div>
            )}
            
            {showPhase3 && (
              <div>
                <h4 className="font-medium">2025 – Teljes Ökoszisztéma</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>LovableCoin (LOV) bevezetése</li>
                  <li>További modulok aktiválása</li>
                  <li>Globális terjeszkedés</li>
                  <li>Lovable Nation projekt előkészítése</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
