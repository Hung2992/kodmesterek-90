
import React from 'react';
import { SkillCategory as SkillCategoryType } from "@/types/expertise";
import { SkillItem } from "./SkillItem";

interface SkillCategoryProps {
  category: SkillCategoryType;
}

export function SkillCategoryComponent({ category }: SkillCategoryProps) {
  return (
    <div className="bg-nexus p-4 rounded-lg">
      <div className="flex items-center mb-3">
        <div className="p-2 rounded-full bg-nexus-primary/20 text-nexus-primary mr-2">
          {category.icon}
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
