
import { cn } from './utils';

export function getSkillLevelClass(level: number) {
  if (level >= 85) return "bg-green-500";
  if (level >= 70) return "bg-blue-500";
  if (level >= 50) return "bg-yellow-500";
  return "bg-red-500";
}

export function getProgressClass(progress: number) {
  if (progress >= 75) return "bg-green-500";
  if (progress >= 50) return "bg-blue-500";
  if (progress >= 25) return "bg-yellow-500";
  return "bg-red-500";
}
