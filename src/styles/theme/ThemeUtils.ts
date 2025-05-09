
import { colors } from './tokens/colors';
import { RoadmapPhaseType } from '@/components/quantum/roadmap/RoadmapContext';
import { useTheme } from './ThemeProvider';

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
export const getRoadmapBadgeClasses = (phase: RoadmapPhaseType): string => {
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
export const getRoadmapCardClasses = (phase: RoadmapPhaseType): string => {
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

/**
 * Hook a roadmap fázisok stílusainak kezeléséhez
 * @param phase - A roadmap fázisa (1, 2 vagy 3)
 * @returns - A fázishoz tartozó stílusok és jellemzők
 */
export const usePhaseStyles = (phase: RoadmapPhaseType) => {
  const theme = useTheme();
  
  const getPhaseIcon = (phaseNumber: RoadmapPhaseType) => {
    switch (phaseNumber) {
      case 1: return 'shield-check';
      case 2: return 'shield-half';
      case 3: return 'shield-alert';
      default: return 'shield';
    }
  };
  
  return {
    // Színek
    color: theme.colors.phase[phase],
    lightColor: getRoadmapPhaseColor(phase, 'light'),
    darkColor: getRoadmapPhaseColor(phase, 'dark'),
    
    // Tailwind osztályok
    badgeClasses: getRoadmapBadgeClasses(phase),
    cardClasses: getRoadmapCardClasses(phase),
    
    // Icon
    iconName: getPhaseIcon(phase),
    
    // Fázis név
    phaseName: `Phase ${phase}`,
    
    // Időtartam (példa, ez később feltölthető valós adatokkal)
    timePeriod: phase === 1 ? '2023-2024' : phase === 2 ? '2024-2025' : '2025+'
  };
};
