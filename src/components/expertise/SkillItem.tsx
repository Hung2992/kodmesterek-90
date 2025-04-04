
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Skill } from "@/types/expertise";
import { getSkillLevelClass } from "@/utils/expertise-utils";
import { cn } from '@/lib/utils';

interface SkillItemProps {
  skill: Skill;
}

export function SkillItem({ skill }: SkillItemProps) {
  return (
    <div>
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
  );
}
