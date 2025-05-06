
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { useRoadmap } from './RoadmapContext';
import { StepItem } from './StepItem';
import { ModularStructure } from './ModularStructure';
import { LovableNationIntegration } from './LovableNationIntegration';
import { StrategicPartnerships } from './StrategicPartnerships';

export function DefaultView() {
  const { filter, setFilter } = useRoadmap();
  
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 mb-4">
        <Badge 
          className={`cursor-pointer ${filter === 'all' ? 'bg-blue-600' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
          onClick={() => setFilter('all')}
        >
          All Phases
        </Badge>
        <Badge 
          className={`cursor-pointer ${filter === 'phase1' ? 'bg-green-600' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
          onClick={() => setFilter('phase1')}
        >
          Phase 1 (2023-2024)
        </Badge>
        <Badge 
          className={`cursor-pointer ${filter === 'phase2' ? 'bg-purple-600' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
          onClick={() => setFilter('phase2')}
        >
          Phase 2 (2024-2025)
        </Badge>
        <Badge 
          className={`cursor-pointer ${filter === 'phase3' ? 'bg-amber-600' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
          onClick={() => setFilter('phase3')}
        >
          Phase 3 (2025+)
        </Badge>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(filter === 'all' || filter === 'phase1') && (
          <>
            <StepItem
              number={1}
              title="QBankShield MVP Launch"
              description="Initial launch of the quantum-resistant financial security module."
              timing="Q1 2024"
              color="blue"
            />
            <StepItem
              number={2}
              title="Quantum Key Distribution"
              description="Implementation of quantum key distribution framework."
              timing="Q2 2024"
              color="blue"
            />
          </>
        )}
        
        {(filter === 'all' || filter === 'phase2') && (
          <>
            <StepItem
              number={3}
              title="QuantumCreditX Token Launch"
              description="Introduction of the QCX utility token for the ecosystem."
              timing="Q3 2024"
              color="purple"
            />
            <StepItem
              number={4}
              title="Enterprise Integration Partners"
              description="Strategic partnerships with financial institutions and enterprises."
              timing="Q4 2024"
              color="purple"
            />
          </>
        )}
        
        {(filter === 'all' || filter === 'phase3') && (
          <>
            <StepItem
              number={5}
              title="LovableCoin Integration"
              description="Full integration with the upcoming Lovable ecosystem token."
              timing="Q1 2025"
              color="amber"
            />
            <StepItem
              number={6}
              title="Global Security Network"
              description="Expansion to global quantum-resistant security network."
              timing="Q2 2025"
              color="amber"
            />
          </>
        )}
      </div>
      
      {filter === 'all' && (
        <>
          <ModularStructure />
          {filter === 'all' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LovableNationIntegration />
              <StrategicPartnerships />
            </div>
          )}
        </>
      )}
    </div>
  );
}
