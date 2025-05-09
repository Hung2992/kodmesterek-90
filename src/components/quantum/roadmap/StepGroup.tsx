
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StepItem } from './StepItem';
import { usePhaseStyles } from '@/styles/theme/ThemeUtils';
import { RoadmapPhaseType } from './RoadmapContext';

interface Step {
  number: number;
  title: string;
  description: string;
  timing: string;
}

interface StepGroupProps {
  phase: RoadmapPhaseType;
  title: string;
  description?: string;
  steps: Step[];
}

export function StepGroup({ phase, title, description, steps }: StepGroupProps) {
  const styles = usePhaseStyles(phase);
  
  // Map phase to color for StepItem
  const getColorForPhase = (phase: RoadmapPhaseType): "blue" | "purple" | "amber" | "green" | "red" => {
    switch (phase) {
      case 1: return "blue";
      case 2: return "purple";
      case 3: return "amber";
      default: return "blue";
    }
  };
  
  // Get the correct Lucide icon based on phase
  const PhaseIcon = {
    'shield': Shield,
    'shield-check': ShieldCheck,
    'shield-half': ShieldHalf, 
    'shield-alert': ShieldAlert
  }[styles.iconName];
  
  return (
    <Card className={`mb-6 border-l-4`} style={{ borderLeftColor: styles.color }}>
      <CardHeader className="pb-2">
        <div className="flex items-center">
          <Badge className={styles.badgeClasses}>
            <PhaseIcon className="h-3 w-3 mr-1" />
            Phase {phase}
          </Badge>
          <CardTitle className="text-lg ml-2">{title}</CardTitle>
        </div>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, index) => (
            <StepItem
              key={index}
              number={step.number}
              title={step.title}
              description={step.description}
              timing={step.timing}
              color={getColorForPhase(phase)}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// We need to import these for the dynamic icon components
import { Shield, ShieldCheck, ShieldHalf, ShieldAlert } from "lucide-react";
