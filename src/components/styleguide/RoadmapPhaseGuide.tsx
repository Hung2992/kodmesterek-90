
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Shield, ShieldCheck, ShieldHalf, ShieldAlert } from "lucide-react";
import { usePhaseStyles } from '@/styles/theme/ThemeUtils';
import { StepItem } from '@/components/quantum/roadmap/StepItem';
import { RoadmapPhaseType } from '@/components/quantum/roadmap/RoadmapContext';

/**
 * PhaseShowcase komponens - Egy roadmap fázis stílusainak bemutatása
 */
interface PhaseShowcaseProps {
  phase: RoadmapPhaseType;
}

const PhaseShowcase = ({ phase }: PhaseShowcaseProps) => {
  const styles = usePhaseStyles(phase);
  
  // Fixed the TypeScript error by creating a proper icon mapping
  const iconMapping = {
    'shield': Shield,
    'shield-check': ShieldCheck,
    'shield-half': ShieldHalf, 
    'shield-alert': ShieldAlert
  };
  
  // Type assertion to ensure iconName is a valid key
  const iconKey = styles.iconName as keyof typeof iconMapping;
  const IconComponent = iconMapping[iconKey];
  
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Badge className={styles.badgeClasses}>
          <IconComponent className="h-3 w-3 mr-1" />
          Phase {phase}
        </Badge>
        <span className="text-sm">Badge style for Phase {phase}</span>
      </div>
      
      <div className={`p-4 rounded-lg ${styles.cardClasses} border`}>
        <h3 className="font-medium mb-2">Card style for Phase {phase}</h3>
        <p className="text-sm">This demonstrates the card background and styling for Phase {phase}.</p>
        <div className="mt-2 flex gap-2">
          <div className="p-2 rounded" style={{ backgroundColor: styles.color }}>Base</div>
          <div className="p-2 rounded" style={{ backgroundColor: styles.lightColor }}>Light</div>
          <div className="p-2 rounded text-white" style={{ backgroundColor: styles.darkColor }}>Dark</div>
        </div>
      </div>
      
      <div className="mt-4">
        <StepItem
          number={phase}
          title={`Phase ${phase}: ${styles.phaseName}`}
          description={`This is an example step for ${styles.phaseName}`}
          timing={styles.timePeriod}
          color={phase === 1 ? "blue" : phase === 2 ? "purple" : "amber"}
        />
      </div>
    </div>
  );
};

/**
 * RoadmapPhaseGuide komponens - A különböző roadmap fázisok vizuális stílusait bemutató komponens
 */
export const RoadmapPhaseGuide = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Roadmap Phases</CardTitle>
        <CardDescription>Visual styles for different roadmap phases</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <PhaseShowcase phase={1} />
        <Separator />
        <PhaseShowcase phase={2} />
        <Separator />
        <PhaseShowcase phase={3} />
      </CardContent>
    </Card>
  );
};
