
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, ShieldCheck, ShieldHalf, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useRoadmap, RoadmapPhaseType } from './RoadmapContext';
import { useTheme } from '@/styles/theme/ThemeProvider';
import { usePhaseStyles } from '@/styles/theme/ThemeUtils';

export function QBankShieldRoadmap() {
  const { isPhaseVisible } = useRoadmap();
  const theme = useTheme();
  
  // Ikonok dinamikus megjelenítéséhez
  const iconComponents = {
    'shield': Shield,
    'shield-check': ShieldCheck,
    'shield-half': ShieldHalf,
    'shield-alert': ShieldAlert
  };
  
  // PhaseSection komponens a kód újrafelhasználáshoz
  const PhaseSection = ({ phase, title, items }: { 
    phase: RoadmapPhaseType, 
    title: string, 
    items: string[] 
  }) => {
    if (!isPhaseVisible(phase)) return null;
    
    const styles = usePhaseStyles(phase);
    const PhaseIcon = iconComponents[styles.iconName as keyof typeof iconComponents];
    
    return (
      <div className="mb-4">
        <Badge className={`${styles.badgeClasses} mb-2`}>
          <PhaseIcon className="h-3 w-3 mr-1" />
          {`${phase}. Fázis`}
        </Badge>
        <h3 className="text-md font-semibold mb-2">{title}</h3>
        <ul className="list-disc pl-5 space-y-1">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    );
  };
  
  // Timeline Item komponens
  const TimelineItem = ({ phase, title, items }: { 
    phase: RoadmapPhaseType, 
    title: string, 
    items: string[] 
  }) => {
    if (!isPhaseVisible(phase)) return null;
    
    const styles = usePhaseStyles(phase);
    
    return (
      <div className={`p-3 rounded-md ${styles.cardClasses} mb-3`}>
        <h4 className="font-medium">{title}</h4>
        <ul className="list-disc pl-5 space-y-1">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    );
  };
  
  return (
    <Card className="mb-6">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Shield className={`h-5 w-5 mr-2 text-[${theme.colors.secondary[500]}]`} />
          QBankShield - Kvantum-rezisztens Pénzügyi Védelem
        </CardTitle>
      </CardHeader>
      <CardContent>
        <PhaseSection
          phase={1}
          title="MVP Funkciók"
          items={[
            "Zero-Knowledge kvantum rezisztens autentikáció",
            "Adattárolás kvantum-safe titkosítással (lattice alapú)",
            "AI-alapú anomália detektálás (pénzügyi csalás vagy adatmanipuláció)",
            "Blockchain audit rendszer a tranzakciók naplózására",
            "QuantumCreditX (QCX) token integráció előkészítése"
          ]}
        />
        
        <div className="mb-4">
          <h3 className="text-md font-semibold mb-2">Fejlesztési Ütemterv</h3>
          <div className="space-y-4">
            <TimelineItem
              phase={1}
              title="2023 Q4 – Proto Fázis"
              items={[
                "UX/UI mockup",
                "Modul struktúra + technológiai stack meghatározása",
                "Git repo, CI/CD alap beállítás",
                "Lovable License Protocol integrációs terv"
              ]}
            />
            
            <TimelineItem
              phase={1}
              title="2024 Q1/Q2 – MVP Core"
              items={[
                "Kvantum-rezisztens crypto integráció (NIST post-quantum algo)",
                "AI anomaly detection modul (pénzmozgás elemzés)",
                "API gateway + dashboard implementáció",
                "Első pilot partnerek bevonása (demo bank / sandbox)"
              ]}
            />
            
            <TimelineItem
              phase={2}
              title="2024 Q3/Q4 – Piaci Terjeszkedés"
              items={[
                "Teljes funkcionalitású QBankShield piacra dobása",
                "QuantumCreditX (QCX) token rendszer aktiválása",
                "Nemzetközi partnerségek kialakítása",
                "Validátor hálózat kiépítése"
              ]}
            />
            
            <TimelineItem
              phase={3}
              title="2025 – Teljes Ökoszisztéma"
              items={[
                "LovableCoin (LOV) bevezetése",
                "További modulok aktiválása",
                "Globális terjeszkedés",
                "Lovable Nation projekt előkészítése"
              ]}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
