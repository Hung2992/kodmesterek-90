
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Import the smaller components we created
import { DefaultView } from './roadmap/DefaultView';
import { TechnicalView } from './roadmap/TechnicalView';

export function QuantumRoadmap() {
  const [view, setView] = useState<'default' | 'technical'>('default');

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
