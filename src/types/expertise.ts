
import { LucideIcon } from "lucide-react";

export interface Skill {
  name: string;
  level: number;
  certification?: string;
  inTraining?: boolean;
  securityClearance?: SecurityClearanceLevel;
}

export interface SkillCategory {
  id: string;
  name: string;
  icon: LucideIcon;
  skills: Skill[];
  securityLevel?: SecurityLevel;
}

export interface MemberTraining {
  name: string;
  course: string;
  progress: number;
  completionDate: string;
}

export type SecurityLevel = 'normal' | 'confidential' | 'secret' | 'top-secret';
export type SecurityClearanceLevel = 'L1' | 'L2' | 'L3' | 'L4' | 'L5';
