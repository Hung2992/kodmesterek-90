
import { cn } from '@/lib/utils';
import { SecurityLevel, SecurityClearanceLevel } from '@/types/expertise';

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

export function getSecurityLevelClass(level?: SecurityLevel) {
  switch (level) {
    case 'top-secret': return "bg-red-600 text-white";
    case 'secret': return "bg-amber-500 text-black";
    case 'confidential': return "bg-blue-500 text-white";
    default: return "bg-gray-500 text-white";
  }
}

export function getSecurityLevelName(level?: SecurityLevel): string {
  switch (level) {
    case 'top-secret': return "Szigorúan Titkos";
    case 'secret': return "Titkos";
    case 'confidential': return "Bizalmas";
    default: return "Normál";
  }
}

export function getSecurityClearanceColor(level?: SecurityClearanceLevel): string {
  switch (level) {
    case 'L5': return "bg-purple-600";
    case 'L4': return "bg-red-600";
    case 'L3': return "bg-amber-500";
    case 'L2': return "bg-blue-500";
    case 'L1': return "bg-green-500";
    default: return "bg-gray-400";
  }
}
