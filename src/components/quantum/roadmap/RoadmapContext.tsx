
import React, { createContext, useContext, useState, ReactNode } from 'react';

// Define consistent type names that will be used throughout the application
export type RoadmapViewType = 'default' | 'technical';
export type RoadmapFilterType = 'all' | 'phase1' | 'phase2' | 'phase3';
export type RoadmapPhaseType = 1 | 2 | 3;

// Konvertáljuk a string filter értékeket konkrét fázisszámra
export const filterToPhase = (filter: RoadmapFilterType): RoadmapPhaseType | null => {
  switch (filter) {
    case 'phase1': return 1;
    case 'phase2': return 2;
    case 'phase3': return 3;
    default: return null;
  }
};

interface RoadmapContextValue {
  view: RoadmapViewType;
  filter: RoadmapFilterType;
  setView: (view: RoadmapViewType) => void;
  setFilter: (filter: RoadmapFilterType) => void;
  // Új segédfüggvény: ellenőrzi, hogy egy adott fázis látható-e a jelenlegi szűrővel
  isPhaseVisible: (phase: RoadmapPhaseType) => boolean;
}

const RoadmapContext = createContext<RoadmapContextValue | undefined>(undefined);

export const RoadmapProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  const [view, setView] = useState<RoadmapViewType>('default');
  const [filter, setFilter] = useState<RoadmapFilterType>('all');

  // Segédfüggvény a fázisok láthatóságának ellenőrzésére
  const isPhaseVisible = (phase: RoadmapPhaseType): boolean => {
    if (filter === 'all') return true;
    return filter === `phase${phase}`;
  };

  return (
    <RoadmapContext.Provider value={{ view, filter, setView, setFilter, isPhaseVisible }}>
      {children}
    </RoadmapContext.Provider>
  );
};

export const useRoadmap = (): RoadmapContextValue => {
  const context = useContext(RoadmapContext);
  if (context === undefined) {
    throw new Error('useRoadmap must be used within a RoadmapProvider');
  }
  return context;
};
