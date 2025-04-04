
import React from 'react';
import { quantumSkillCategories } from "@/data/quantum-expertise-data";
import { SkillCategoryComponent } from "./SkillCategory";

export function QuantumTab() {
  return (
    <div className="p-6 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quantumSkillCategories.map((category) => (
          <SkillCategoryComponent key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}
