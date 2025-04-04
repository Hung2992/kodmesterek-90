
import React from 'react';
import { SkillCategory as SkillCategoryType } from "@/types/expertise";
import { SkillItem } from "./SkillItem";

interface SkillCategoryProps {
  category: SkillCategoryType;
}

export function SkillCategoryComponent({ category }: SkillCategoryProps) {
  const Icon = category.icon;
  
  return (
    <div className="bg-nexus p-4 rounded-lg">
      <div className="flex items-center mb-3">
        <div className="p-2 rounded-full bg-nexus-primary/20 text-nexus-primary mr-2">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="font-medium">{category.name}</h3>
      </div>
      <div className="space-y-3">
        {category.skills.map((skill, idx) => (
          <SkillItem key={idx} skill={skill} />
        ))}
      </div>
    </div>
  );
}
