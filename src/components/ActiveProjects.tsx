
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, AlertCircle, Users } from "lucide-react";
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  title: string;
  description: string;
  status: 'active' | 'pending' | 'critical';
  dueDate: string;
  teamSize: number;
  tags: string[];
}

function ProjectCard({ title, description, status, dueDate, teamSize, tags }: ProjectCardProps) {
  return (
    <Card className="bg-nexus-muted border-nexus-muted hover:border-nexus-secondary/50 transition-all duration-300">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <div>
            {status === 'active' && (
              <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30">
                <CheckCircle2 className="h-3 w-3 mr-1" /> Aktív
              </Badge>
            )}
            {status === 'pending' && (
              <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30">
                <Clock className="h-3 w-3 mr-1" /> Folyamatban
              </Badge>
            )}
            {status === 'critical' && (
              <Badge className="bg-red-500/20 text-red-500 hover:bg-red-500/30">
                <AlertCircle className="h-3 w-3 mr-1" /> Kritikus
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground mb-3">{description}</p>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center">
            <Clock className="h-3 w-3 mr-1 text-muted-foreground" />
            <span>{dueDate}</span>
          </div>
          <div className="flex items-center">
            <Users className="h-3 w-3 mr-1 text-muted-foreground" />
            <span>{teamSize}</span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          {tags.map((tag, index) => (
            <span
              key={index}
              className="inline-block px-2 py-0.5 rounded-full text-[10px] bg-nexus-muted text-nexus-foreground/70 border border-nexus-muted/60"
            >
              {tag}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function ActiveProjects() {
  const projects = [
    {
      title: "Globális Hőmérséklet Monitor",
      description: "Valós idejű adatgyűjtés és elemzés a globális felmelegedés követésére.",
      status: "active" as const,
      dueDate: "2025. Júl. 15",
      teamSize: 8,
      tags: ["Klíma", "Elemzés", "IoT"]
    },
    {
      title: "Kvantum Titkosítás",
      description: "Fejlett kvantum-biztos titkosítási protokollok kifejlesztése.",
      status: "pending" as const,
      dueDate: "2025. Aug. 30",
      teamSize: 5,
      tags: ["Biztonság", "Kutatás"]
    },
    {
      title: "AI Etikai Keretrendszer",
      description: "Nemzetközi AI fejlesztési és etikai szabványok kidolgozása.",
      status: "active" as const,
      dueDate: "2025. Szept. 22",
      teamSize: 12,
      tags: ["AI", "Etika", "Szabályozás"]
    },
    {
      title: "Vízbiztonság Kezdeményezés",
      description: "Vízforrások megtisztítására és védelmére szolgáló stratégiák.",
      status: "critical" as const,
      dueDate: "2025. Jún. 10",
      teamSize: 7,
      tags: ["Víz", "Egészség", "Fenntarthatóság"]
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Aktív Projektek</h2>
        <Badge className="bg-nexus-primary text-white hover:bg-nexus-primary/90">12 Projekt</Badge>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {projects.map((project, index) => (
          <ProjectCard
            key={index}
            title={project.title}
            description={project.description}
            status={project.status}
            dueDate={project.dueDate}
            teamSize={project.teamSize}
            tags={project.tags}
          />
        ))}
      </div>
    </div>
  );
}
