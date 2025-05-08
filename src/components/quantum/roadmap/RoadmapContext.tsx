
import React, { createContext, useContext, useState, ReactNode } from 'react';

// Define consistent type names that will be used throughout the application
export type RoadmapViewType = 'default' | 'technical';
export type RoadmapFilterType = 'all' | 'phase1' | 'phase2' | 'phase3';

interface RoadmapContextValue {
  view: RoadmapViewType;
  filter: RoadmapFilterType;
  setView: (view: RoadmapViewType) => void;
  setFilter: (filter: RoadmapFilterType) => void;
}

const RoadmapContext = createContext<RoadmapContextValue | undefined>(undefined);

export const RoadmapProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  const [view, setView] = useState<RoadmapViewType>('default');
  const [filter, setFilter] = useState<RoadmapFilterType>('all');

  return (
    <RoadmapContext.Provider value={{ view, filter, setView, setFilter }}>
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
