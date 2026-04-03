
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, AlertCircle, Users, Inbox } from "lucide-react";
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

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
  const { data: contracts, isLoading } = useQuery({
    queryKey: ['active-projects-contracts'],
    queryFn: async () => {
      const { data } = await supabase
        .from('contracts')
        .select('id, title, notes, status, expiry_date, tags, party_b_company')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(8);
      return data ?? [];
    },
  });

  const projects = (contracts ?? []).map(c => ({
    title: c.title,
    description: c.notes ?? 'Nincs leírás',
    status: 'active' as const,
    dueDate: c.expiry_date ?? '-',
    teamSize: 0,
    tags: c.tags ?? [],
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Aktív Projektek</h2>
        <Badge className="bg-nexus-primary text-white hover:bg-nexus-primary/90">
          {projects.length} Projekt
        </Badge>
      </div>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Betöltés...</p>
      ) : projects.length === 0 ? (
        <Card className="bg-nexus-muted border-nexus-muted">
          <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Inbox className="h-10 w-10 mb-2 opacity-40" />
            <p className="text-sm">Nincs aktív projekt</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
          {projects.map((project, index) => (
            <ProjectCard key={index} {...project} />
          ))}
        </div>
      )}
    </div>
  );
}
