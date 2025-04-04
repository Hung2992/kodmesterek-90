import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { cn } from '@/lib/utils';

type StepStatus = 'completed' | 'in-progress' | 'pending' | 'risk';

interface ProcessStep {
  id: number;
  title: string;
  description: string;
  status: StepStatus;
  owner: string;
  deadline?: string;
  dependencies?: number[];
}

interface StepGroup {
  id: string;
  name: string;
  steps: ProcessStep[];
}

export function ProcessSteps() {
  const [visibleGroup, setVisibleGroup] = useState<string>('operations');
  
  const stepGroups: StepGroup[] = [
    {
      id: 'operations',
      name: 'Műveleti folyamat',
      steps: [
        {
          id: 1,
          title: 'Kezdeti tervezés',
          description: 'A projekt céljainak és követelményeinek meghatározása',
          status: 'completed',
          owner: 'Vezetők',
          deadline: '2024-03-01'
        },
        {
          id: 2,
          title: 'Csapat kiválasztás',
          description: 'A megfelelő szakértők kiválasztása a projekthez',
          status: 'completed',
          owner: 'Műveleti koordinátorok',
          deadline: '2024-03-15',
          dependencies: [1]
        },
        {
          id: 3,
          title: 'Biztonsági protokollok bevezetése',
          description: 'Titkosítási és biztonsági rendszerek telepítése',
          status: 'in-progress',
          owner: 'Rendszergazdák',
          deadline: '2024-04-20',
          dependencies: [2]
        },
        {
          id: 4,
          title: 'Logisztikai előkészületek',
          description: 'Szükséges eszközök és erőforrások biztosítása',
          status: 'in-progress',
          owner: 'Karmány emberek',
          deadline: '2024-04-30',
          dependencies: [2]
        },
        {
          id: 5,
          title: 'Információgyűjtés',
          description: 'Szükséges háttéradatok és információk beszerzése',
          status: 'pending',
          owner: 'Kémek',
          deadline: '2024-05-15',
          dependencies: [3]
        },
        {
          id: 6,
          title: 'Terv végrehajtás',
          description: 'A projekt megvalósítása a specifikációk szerint',
          status: 'pending',
          owner: 'Teljes csapat',
          deadline: '2024-06-30',
          dependencies: [3, 4, 5]
        }
      ]
    },
    {
      id: 'security',
      name: 'Biztonsági protokoll',
      steps: [
        {
          id: 1,
          title: 'Biztonsági értékelés',
          description: 'Jelenlegi rendszerek és folyamatok felmérése',
          status: 'completed',
          owner: 'Rendszergazdák',
          deadline: '2024-03-05'
        },
        {
          id: 2,
          title: 'Titkosítási rendszerek telepítése',
          description: 'End-to-end titkosítás implementálása',
          status: 'completed',
          owner: 'Rendszergazdák',
          deadline: '2024-03-25',
          dependencies: [1]
        },
        {
          id: 3,
          title: 'Hozzáférési jogosultságok beállítása',
          description: 'Zero Trust és RBAC rendszerek konfigurálása',
          status: 'in-progress',
          owner: 'Rendszergazdák',
          deadline: '2024-04-15',
          dependencies: [2]
        },
        {
          id: 4,
          title: 'Munkatársak biztonsági képzése',
          description: 'A csapat felkészítése a biztonsági protokollokra',
          status: 'risk',
          owner: 'Műveleti koordinátorok',
          deadline: '2024-04-25',
          dependencies: [3]
        },
        {
          id: 5,
          title: 'Penetrációs tesztelés',
          description: 'Rendszerek külső biztonsági auditálása',
          status: 'pending',
          owner: 'Külső szakértők',
          deadline: '2024-05-10',
          dependencies: [3, 4]
        }
      ]
    },
    {
      id: 'logistics',
      name: 'Logisztikai terv',
      steps: [
        {
          id: 1,
          title: 'Erőforrás felmérés',
          description: 'Szükséges eszközök és anyagok listázása',
          status: 'completed',
          owner: 'Karmány emberek',
          deadline: '2024-03-10'
        },
        {
          id: 2,
          title: 'Beszállítók kiválasztása',
          description: 'Megbízható partnerek felkutatása',
          status: 'completed',
          owner: 'Karmány emberek',
          deadline: '2024-03-30',
          dependencies: [1]
        },
        {
          id: 3,
          title: 'Beszerzési terv végrehajtása',
          description: 'Eszközök és anyagok beszerzése',
          status: 'in-progress',
          owner: 'Karmány emberek',
          deadline: '2024-04-20',
          dependencies: [2]
        },
        {
          id: 4,
          title: 'Raktározás és elosztás',
          description: 'Beszerzett anyagok biztonságos tárolása',
          status: 'pending',
          owner: 'Karmány emberek',
          deadline: '2024-05-05',
          dependencies: [3]
        },
        {
          id: 5,
          title: 'Utánpótlási terv',
          description: 'Folyamatos ellátás biztosítása',
          status: 'pending',
          owner: 'Karmány emberek',
          deadline: '2024-05-20',
          dependencies: [4]
        }
      ]
    }
  ];
  
  function getStatusIcon(status: StepStatus) {
    switch(status) {
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'in-progress':
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'risk':
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  }
  
  function getStatusClass(status: StepStatus): string {
    switch(status) {
      case 'completed':
        return "bg-green-500";
      case 'in-progress':
        return "bg-blue-500";
      case 'risk':
        return "bg-orange-500";
      case 'pending':
        return "bg-gray-400";
    }
  }

  function getStatusText(status: StepStatus): string {
    switch(status) {
      case 'completed':
        return "Kész";
      case 'in-progress':
        return "Folyamatban";
      case 'risk':
        return "Kockázatos";
      case 'pending':
        return "Függőben";
    }
  }
  
  const currentGroup = stepGroups.find(group => group.id === visibleGroup) || stepGroups[0];
  
  return (
    <Card className="bg-nexus-muted border-nexus-muted">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">Folyamat lépések</CardTitle>
          <div className="flex space-x-2">
            {stepGroups.map(group => (
              <button 
                key={group.id}
                className={cn(
                  "px-3 py-1 text-xs rounded-md",
                  visibleGroup === group.id 
                    ? "bg-nexus-primary text-white" 
                    : "bg-nexus hover:bg-nexus/80"
                )}
                onClick={() => setVisibleGroup(group.id)}
              >
                {group.name}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6 py-2">
          {currentGroup.steps.map((step) => (
            <div 
              key={step.id}
              className={cn(
                "relative pl-8 pb-5",
                step.id !== currentGroup.steps.length && "border-l-2 border-dashed border-gray-300 dark:border-gray-700"
              )}
            >
              <div className="absolute -left-[7px] top-0 rounded-full p-1 bg-nexus-muted">
                <div className={cn("w-3 h-3 rounded-full", getStatusClass(step.status))}></div>
              </div>
              
              <div className="mb-1 flex items-center justify-between">
                <h3 className="text-sm font-medium flex items-center">
                  {step.title}
                  {step.dependencies && step.dependencies.length > 0 && (
                    <span className="ml-2 text-xs text-gray-500">
                      (Előfeltétel: #{step.dependencies.join(', #')})
                    </span>
                  )}
                </h3>
                <Badge className={cn("text-xs", 
                  step.status === 'completed' ? "bg-green-500" :
                  step.status === 'in-progress' ? "bg-blue-500" :
                  step.status === 'risk' ? "bg-orange-500" :
                  "bg-gray-400"
                )}>
                  {getStatusText(step.status)}
                </Badge>
              </div>
              
              <p className="text-xs text-muted-foreground mb-2">{step.description}</p>
              
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center">
                  <span className="font-semibold">Felelős:</span>
                  <span className="ml-1">{step.owner}</span>
                </span>
                {step.deadline && (
                  <span className="flex items-center">
                    <span className="font-semibold">Határidő:</span>
                    <span className="ml-1">{step.deadline}</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
