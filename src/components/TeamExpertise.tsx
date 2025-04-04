
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu, BookOpen, Shield, UserX } from "lucide-react";
import { cn } from '@/lib/utils';
import { SkillsTab } from './expertise/SkillsTab';
import { TrainingTab } from './expertise/TrainingTab';
import { QuantumTab } from './expertise/QuantumTab';
import { ThreatDetection } from './quantum/ThreatDetection';

export function TeamExpertise() {
  const [activeTab, setActiveTab] = useState<'skills' | 'training' | 'quantum' | 'threats'>('skills');
  
  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">Csapat Szakértelem</CardTitle>
          <div className="flex space-x-2">
            <button 
              className={cn(
                "px-3 py-1 text-xs rounded-md",
                activeTab === 'skills' 
                  ? "bg-nexus-primary text-white" 
                  : "bg-nexus hover:bg-nexus/80"
              )}
              onClick={() => setActiveTab('skills')}
            >
              <Shield className="h-3.5 w-3.5 inline mr-1" />
              Készségek
            </button>
            <button 
              className={cn(
                "px-3 py-1 text-xs rounded-md",
                activeTab === 'quantum' 
                  ? "bg-nexus-accent text-white" 
                  : "bg-nexus hover:bg-nexus/80"
              )}
              onClick={() => setActiveTab('quantum')}
            >
              <Cpu className="h-3.5 w-3.5 inline mr-1" />
              Kvantum
            </button>
            <button 
              className={cn(
                "px-3 py-1 text-xs rounded-md",
                activeTab === 'threats' 
                  ? "bg-red-600 text-white" 
                  : "bg-nexus hover:bg-nexus/80"
              )}
              onClick={() => setActiveTab('threats')}
            >
              <UserX className="h-3.5 w-3.5 inline mr-1" />
              Fenyegetések
            </button>
            <button 
              className={cn(
                "px-3 py-1 text-xs rounded-md",
                activeTab === 'training' 
                  ? "bg-nexus-primary text-white" 
                  : "bg-nexus hover:bg-nexus/80"
              )}
              onClick={() => setActiveTab('training')}
            >
              <BookOpen className="h-3.5 w-3.5 inline mr-1" />
              Képzések
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {activeTab === 'skills' ? <SkillsTab /> : 
         activeTab === 'quantum' ? <QuantumTab /> : 
         activeTab === 'threats' ? <ThreatDetection /> :
         <TrainingTab />}
      </CardContent>
    </Card>
  );
}
