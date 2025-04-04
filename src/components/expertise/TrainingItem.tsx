
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { MemberTraining } from "@/types/expertise";
import { getProgressClass } from "@/utils/expertise-utils";
import { cn } from '@/lib/utils';

interface TrainingItemProps {
  training: MemberTraining;
}

export function TrainingItem({ training }: TrainingItemProps) {
  return (
    <div className="bg-nexus p-3 rounded-lg">
      <div className="flex justify-between mb-1">
        <span className="font-medium text-sm">{training.name}</span>
        <Badge 
          className={cn(
            "text-white text-xs",
            training.progress >= 75 ? "bg-green-600" : 
            training.progress >= 50 ? "bg-blue-600" : 
            training.progress >= 25 ? "bg-yellow-600" : "bg-red-600"
          )}
        >
          {training.progress}% Kész
        </Badge>
      </div>
      <div className="text-xs mb-2">{training.course}</div>
      <div className="w-full bg-nexus/60 rounded-full h-2 mb-1">
        <div 
          className={cn(
            "h-2 rounded-full",
            getProgressClass(training.progress)
          )}
          style={{ width: `${training.progress}%` }}
        />
      </div>
      <div className="text-xs text-muted-foreground">
        Várható befejezés: {training.completionDate}
      </div>
    </div>
  );
}
