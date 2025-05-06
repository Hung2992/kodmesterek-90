
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Import the smaller components we created
import { DefaultView } from './roadmap/DefaultView';
import { TechnicalView } from './roadmap/TechnicalView';
import { RoadmapProvider, useRoadmap } from './roadmap/RoadmapContext';

// A központi komponens, amely integrálja a különböző nézeteket és a context-et
export function QuantumRoadmap() {
  return (
    <RoadmapProvider>
      <QuantumRoadmapContent />
    </RoadmapProvider>
  );
}

// A tartalom komponens, amely már a context-en keresztül kommunikál
function QuantumRoadmapContent() {
  const { view, setView } = useRoadmap();

  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Quantum2025Mind AI Roadmap</h2>
      
      <Tabs defaultValue="default" className="mb-6" onValueChange={(value) => setView(value as 'default' | 'technical')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="default">Standard View</TabsTrigger>
          <TabsTrigger value="technical">Technical View (20 Steps)</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {view === 'default' ? <DefaultView /> : <TechnicalView />}
    </>
  );
}
