
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Code, Shield, Leaf, LineChart, Database, Cpu, BookOpen } from "lucide-react";
import { cn } from '@/lib/utils';
import { 
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface SkillCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  skills: Skill[];
}

interface Skill {
  name: string;
  level: number;
  certification?: string;
  inTraining?: boolean;
}

interface MemberTraining {
  name: string;
  course: string;
  progress: number;
  completionDate: string;
}

export function TeamExpertise() {
  const [activeTab, setActiveTab] = useState<'skills' | 'training'>('skills');
  
  const skillCategories: SkillCategory[] = [
    {
      id: 'security',
      name: 'Kiberbiztonság',
      icon: <Shield className="h-5 w-5" />,
      skills: [
        { name: 'End-to-end titkosítás', level: 90 },
        { name: 'Hálózati biztonság', level: 85 },
        { name: 'Penetration tesztelés', level: 75 },
        { name: 'Fenyegetés elemzés', level: 80 },
      ]
    },
    {
      id: 'blockchain',
      name: 'Blockchain',
      icon: <Database className="h-5 w-5" />,
      skills: [
        { name: 'Smart kontraktok', level: 85, certification: 'Ethereum Certified Developer' },
        { name: 'DeFi rendszerek', level: 70, inTraining: true },
        { name: 'Tokenomics', level: 75 },
        { name: 'Multi-chain fejlesztés', level: 65, inTraining: true },
      ]
    },
    {
      id: 'ai',
      name: 'Mesterséges intelligencia',
      icon: <Brain className="h-5 w-5" />,
      skills: [
        { name: 'Prediktív elemzés', level: 80 },
        { name: 'Gépi tanulás modellek', level: 75, certification: 'ML Engineer' },
        { name: 'NLP és szövegelemzés', level: 60, inTraining: true },
        { name: 'Automatizált rendszerek', level: 85 },
      ]
    },
    {
      id: 'sustainability',
      name: 'Fenntarthatóság',
      icon: <Leaf className="h-5 w-5" />,
      skills: [
        { name: 'Zöld energiaforrások', level: 70 },
        { name: 'Energiahatékonyság', level: 65, inTraining: true },
        { name: 'Környezetbarát gyártás', level: 55, inTraining: true },
        { name: 'Fenntartható logisztika', level: 60 },
      ]
    },
    {
      id: 'dev',
      name: 'Fejlesztés',
      icon: <Code className="h-5 w-5" />,
      skills: [
        { name: 'Frontend fejlesztés', level: 90, certification: 'React Expert' },
        { name: 'Backend rendszerek', level: 85 },
        { name: 'DevOps és CI/CD', level: 75 },
        { name: 'Mobile app fejlesztés', level: 70 },
      ]
    },
  ];

  const ongoingTrainings: MemberTraining[] = [
    { name: 'Nagy Péter', course: 'Haladó ML és NLP eszközök', progress: 65, completionDate: '2024-08-15' },
    { name: 'Kovács Anna', course: 'Blockchain biztonsági protokollok', progress: 80, completionDate: '2024-07-20' },
    { name: 'Szabó Katalin', course: 'Fenntarthatósági innováció', progress: 40, completionDate: '2024-09-30' },
    { name: 'Tóth Márk', course: 'Zero-Knowledge proofs fejlesztése', progress: 55, completionDate: '2024-07-25' },
    { name: 'Varga Zsolt', course: 'Nemzetközi szabályozás és compliance', progress: 70, completionDate: '2024-08-05' },
  ];

  function getSkillLevelClass(level: number) {
    if (level >= 85) return "bg-green-500";
    if (level >= 70) return "bg-blue-500";
    if (level >= 50) return "bg-yellow-500";
    return "bg-red-500";
  }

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
              <Cpu className="h-3.5 w-3.5 inline mr-1" />
              Készségek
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
        {activeTab === 'skills' ? (
          <div className="px-6 py-4">
            <Carousel 
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-2 md:-ml-4">
                {skillCategories.map((category) => (
                  <CarouselItem key={category.id} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                    <div className="bg-nexus p-4 rounded-lg">
                      <div className="flex items-center mb-3">
                        <div className="p-2 rounded-full bg-nexus-primary/20 text-nexus-primary mr-2">
                          {category.icon}
                        </div>
                        <h3 className="font-medium">{category.name}</h3>
                      </div>
                      <div className="space-y-3">
                        {category.skills.map((skill, idx) => (
                          <div key={idx}>
                            <div className="flex justify-between items-center text-sm mb-1">
                              <span>{skill.name}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs">{skill.level}%</span>
                                {skill.certification && (
                                  <Badge className="bg-blue-600 hover:bg-blue-700 text-[10px] px-1">Cert</Badge>
                                )}
                                {skill.inTraining && (
                                  <Badge className="bg-yellow-600 hover:bg-yellow-700 text-[10px] px-1">Képzés</Badge>
                                )}
                              </div>
                            </div>
                            <div className="w-full bg-nexus/60 rounded-full h-2">
                              <div 
                                className={cn("h-2 rounded-full", getSkillLevelClass(skill.level))}
                                style={{ width: `${skill.level}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="flex justify-center mt-4">
                <CarouselPrevious className="static translate-y-0 mr-2" />
                <CarouselNext className="static translate-y-0" />
              </div>
            </Carousel>
          </div>
        ) : (
          <div className="px-6 py-4 space-y-4">
            <div className="text-sm text-muted-foreground mb-2">
              Folyamatban lévő képzések és tanfolyamok
            </div>
            
            {ongoingTrainings.map((training, idx) => (
              <div key={idx} className="bg-nexus p-3 rounded-lg">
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
                      training.progress >= 75 ? "bg-green-500" : 
                      training.progress >= 50 ? "bg-blue-500" : 
                      training.progress >= 25 ? "bg-yellow-500" : "bg-red-500"
                    )}
                    style={{ width: `${training.progress}%` }}
                  />
                </div>
                <div className="text-xs text-muted-foreground">
                  Várható befejezés: {training.completionDate}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
