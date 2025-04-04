
import React from 'react';
import { ongoingTrainings } from "@/data/expertise-data";
import { TrainingItem } from "./TrainingItem";

export function TrainingTab() {
  return (
    <div className="px-6 py-4 space-y-4">
      <div className="text-sm text-muted-foreground mb-2">
        Folyamatban lévő képzések és tanfolyamok
      </div>
      
      {ongoingTrainings.map((training, idx) => (
        <TrainingItem key={idx} training={training} />
      ))}
    </div>
  );
}
