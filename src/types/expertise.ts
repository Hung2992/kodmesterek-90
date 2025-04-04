
import React from 'react';

export interface Skill {
  name: string;
  level: number;
  certification?: string;
  inTraining?: boolean;
}

export interface SkillCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  skills: Skill[];
}

export interface MemberTraining {
  name: string;
  course: string;
  progress: number;
  completionDate: string;
}
