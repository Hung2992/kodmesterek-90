
import { colors } from './DesignTokens';

// Segédfüggvények a dizájn tokenek használatához

/**
 * Visszaadja a fázisnak megfelelő szín kódot
 * @param phase - A roadmap fázisa (1, 2 vagy 3)
 * @param variant - Opcionális színvariáns (pl. 'light', 'dark')
 */
export const getRoadmapPhaseColor = (phase: 1 | 2 | 3, variant?: 'light' | 'dark') => {
  const baseColor = colors.phase[phase];
  
  // Visszatérés a megfelelő színvariánssal
  if (variant === 'light') {
    switch (phase) {
      case 1: return colors.primary[100];
      case 2: return '#e9d5ff'; // Világos lila
      case 3: return '#fef3c7'; // Világos borostyán
      default: return baseColor;
    }
  }
  
  if (variant === 'dark') {
    switch (phase) {
      case 1: return colors.primary[700];
      case 2: return '#581c87'; // Sötét lila
      case 3: return '#b45309'; // Sötét borostyán
      default: return baseColor;
    }
  }
  
  return baseColor;
};

/**
 * Visszaadja a Tailwind osztályokat egy roadmap fázis badge-hez
 * @param phase - A roadmap fázisa (1, 2 vagy 3)
 */
export const getRoadmapBadgeClasses = (phase: 1 | 2 | 3): string => {
  switch (phase) {
    case 1:
      return 'bg-blue-500 text-white';
    case 2:
      return 'bg-purple-600 text-white';
    case 3:
      return 'bg-amber-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
};

/**
 * Visszaadja a Tailwind osztályokat egy roadmap fázis card-hoz
 * @param phase - A roadmap fázisa (1, 2 vagy 3)
 */
export const getRoadmapCardClasses = (phase: 1 | 2 | 3): string => {
  switch (phase) {
    case 1:
      return 'border-blue-100 bg-blue-50';
    case 2:
      return 'border-purple-100 bg-purple-50';
    case 3:
      return 'border-amber-100 bg-amber-50';
    default:
      return 'border-gray-100 bg-gray-50';
  }
};
