
/**
 * QBank Design System - Component Tokens
 * 
 * Komponens-specifikus stílusdefiníciók, amelyek az alapvető design tokeneket
 * alkalmazzák konkrét komponensekre.
 */

import { spacing } from './spacing';
import { borderRadius } from './layout';
import { shadows } from './effects';

// Komponens specifikus stílusok
export const componentStyles = {
  card: {
    padding: spacing[6],
    borderRadius: borderRadius.lg,
    shadow: shadows.md,
    headerSpacing: spacing[4],
    contentSpacing: spacing[4],
  },
  badge: {
    paddingY: spacing[0.5],
    paddingX: spacing[2],
    borderRadius: borderRadius.full,
    fontSize: 'xs', // fontSize értékek a typography.ts fájlban
    fontWeight: 'semibold', // fontWeight értékek a typography.ts fájlban
  },
  button: {
    paddingY: spacing[2],
    paddingX: spacing[4],
    borderRadius: borderRadius.md,
    fontSize: 'sm', // fontSize értékek a typography.ts fájlban
    fontWeight: 'medium', // fontWeight értékek a typography.ts fájlban
    transitionDuration: 'normal', // transitions duration a effects.ts fájlban
  },
  roadmap: {
    phaseBadgeGap: spacing[2],
    itemSpacing: spacing[4],
    itemGap: spacing[4],
    iconSize: '1.25rem',
  }
};
