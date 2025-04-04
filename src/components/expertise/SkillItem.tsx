
import React from 'react';
import { Skill } from "@/types/expertise";
import { Badge } from "@/components/ui/badge";
import { getSkillLevelClass, getSecurityClearanceColor } from "@/utils/expertise-utils";
import { Sparkles } from "lucide-react";

interface SkillItemProps {
  skill: Skill;
}

export function SkillItem({ skill }: SkillItemProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm">{skill.name}</span>
          {skill.securityClearance && (
            <div 
              className={`h-3 w-3 rounded-full ${getSecurityClearanceColor(skill.securityClearance)}`} 
              title={`Biztonsági szint: ${skill.securityClearance}`}
            ></div>
          )}
          {skill.certification && (
            <Badge variant="outline" className="text-xs py-0 h-5 bg-nexus-muted/50">
              <Sparkles className="h-3 w-3 mr-1" />
              {skill.certification}
            </Badge>
          )}
        </div>
        <span className="text-xs font-mono">{skill.level}%</span>
      </div>
      
      <div className="h-1.5 w-full bg-nexus rounded-full overflow-hidden">
        <div 
          className={`h-full ${getSkillLevelClass(skill.level)}`} 
          style={{ width: `${skill.level}%` }}
        ></div>
      </div>
      
      {skill.inTraining && (
        <div className="mt-1">
          <Badge className="text-[10px] py-0 px-1.5 h-4 bg-nexus-secondary/20 text-nexus-secondary border-nexus-secondary">
            folyamatban
          </Badge>
        </div>
      )}
    </div>
  );
}
