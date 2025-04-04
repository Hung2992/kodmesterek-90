
import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from '@/lib/utils';

interface TeamMemberProps {
  name: string;
  role: string;
  specialty: string;
  status: 'online' | 'offline' | 'away';
  avatar?: string;
  tokens: number;
}

function TeamMember({ name, role, specialty, status, avatar, tokens }: TeamMemberProps) {
  return (
    <div className="flex items-center space-x-4 border-b border-nexus-muted py-3 last:border-0">
      <div className="relative">
        <Avatar>
          <AvatarImage src={avatar} />
          <AvatarFallback className="bg-nexus-muted">{name.substring(0, 2)}</AvatarFallback>
        </Avatar>
        <div 
          className={cn(
            "absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-nexus-muted",
            status === 'online' && "bg-green-500",
            status === 'offline' && "bg-gray-500",
            status === 'away' && "bg-yellow-500"
          )}
        />
      </div>
      
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-none truncate">{name}</p>
        <p className="text-xs text-muted-foreground truncate">{role}</p>
      </div>
      
      <Badge className="bg-nexus-muted text-nexus-foreground hover:bg-nexus-muted/80">
        {specialty}
      </Badge>
      
      <div className="flex items-center text-xs">
        <span className="font-mono text-nexus-accent">{tokens}</span>
        <span className="ml-1 text-nexus-secondary">τ</span>
      </div>
    </div>
  );
}

export function TeamMembers() {
  const members = [
    {
      name: "Kovács Anna",
      role: "Kiberbiztonsági Szakértő",
      specialty: "Védelem",
      status: "online" as const,
      tokens: 2450
    },
    {
      name: "Nagy Péter",
      role: "AI Kutató",
      specialty: "Tech",
      status: "online" as const,
      tokens: 1780
    },
    {
      name: "Szabó Katalin",
      role: "Klimatológus",
      specialty: "Környezet",
      status: "away" as const,
      tokens: 3210
    },
    {
      name: "Tóth Márk",
      role: "Kriptográfus",
      specialty: "Adatvédelem",
      status: "offline" as const,
      tokens: 1920
    },
    {
      name: "Varga Zsolt",
      role: "Nemzetközi Kapcsolatok",
      specialty: "Diplomácia",
      status: "online" as const,
      tokens: 2680
    }
  ];
  
  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">Csapattagok</CardTitle>
          <Badge className="bg-nexus-primary text-white hover:bg-nexus-primary/90">12 Tag</Badge>
        </div>
      </CardHeader>
      <CardContent className="px-6 py-0">
        {members.map((member, index) => (
          <TeamMember
            key={index}
            name={member.name}
            role={member.role}
            specialty={member.specialty}
            status={member.status}
            tokens={member.tokens}
          />
        ))}
        <button className="w-full text-center py-2 text-xs text-nexus-primary hover:text-nexus-secondary mt-2">
          Összes csapattag megtekintése
        </button>
      </CardContent>
    </Card>
  );
}
