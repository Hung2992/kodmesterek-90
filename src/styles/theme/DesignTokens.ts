
/**
 * QBank Design System - Design Tokens
 * 
 * Központi helyen definiált dizájn elemek, amelyek az egész alkalmazásban használhatók.
 * Ezek a tokenek biztosítják a következetes megjelenést minden komponensben.
 */

export const colors = {
  // Alap színek
  primary: {
    50: '#e6f1fe',
    100: '#cce3fd',
    200: '#99c7fb',
    300: '#66aaf9',
    400: '#338ef7',
    500: '#0d73e7',  // Alap árnyalat - QBankShield kék
    600: '#0a5cb9',
    700: '#08458b',
    800: '#052e5d',
    900: '#03172e',
  },
  secondary: {
    50: '#e6fcfc',
    100: '#ccf9f9',
    200: '#99f3f3',
    300: '#66eded',
    400: '#33e6e6',
    500: '#06b6d4',  // QBankShield másodlagos
    600: '#0591a9',
    700: '#046d7f',
    800: '#024854',
    900: '#01242a',
  },
  accent: {
    50: '#fff7e6',
    100: '#ffefcc',
    200: '#ffdf99',
    300: '#ffcf66',
    400: '#ffbf33',
    500: '#f97316',  // Kiemelés - QBankShield akcentus
    600: '#c75c11',
    700: '#95450d',
    800: '#632e08',
    900: '#311704',
  },
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  
  // Speciális roadmap fázis színek
  phase: {
    1: '#0d73e7',  // Kék - Első fázis
    2: '#7e22ce',  // Lila - Második fázis
    3: '#f59e0b',  // Borostyán - Harmadik fázis
  }
};

export const typography = {
  fontFamily: {
    sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    mono: 'Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace',
  },
  fontSize: {
    xs: '0.75rem',     // 12px
    sm: '0.875rem',    // 14px
    base: '1rem',      // 16px
    md: '1.125rem',    // 18px
    lg: '1.25rem',     // 20px
    xl: '1.5rem',      // 24px
    '2xl': '1.875rem', // 30px
    '3xl': '2.25rem',  // 36px
    '4xl': '3rem',     // 48px
  },
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
};

export const spacing = {
  px: '1px',
  0: '0',
  0.5: '0.125rem', // 2px
  1: '0.25rem',    // 4px
  1.5: '0.375rem', // 6px
  2: '0.5rem',     // 8px
  3: '0.75rem',    // 12px
  4: '1rem',       // 16px
  5: '1.25rem',    // 20px
  6: '1.5rem',     // 24px
  8: '2rem',       // 32px
  10: '2.5rem',    // 40px
  12: '3rem',      // 48px
  16: '4rem',      // 64px
  20: '5rem',      // 80px
  24: '6rem',      // 96px
  32: '8rem',      // 128px
};

export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  DEFAULT: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
  none: 'none',
};

export const borderRadius = {
  none: '0',
  sm: '0.125rem',    // 2px
  DEFAULT: '0.25rem', // 4px
  md: '0.375rem',    // 6px
  lg: '0.5rem',      // 8px
  xl: '0.75rem',     // 12px
  '2xl': '1rem',     // 16px
  '3xl': '1.5rem',   // 24px
  full: '9999px',    // Round
};

export const transitions = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  timing: {
    ease: 'ease',
    linear: 'linear',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
  },
};

export const breakpoints = {
  xs: '480px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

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
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  button: {
    paddingY: spacing[2],
    paddingX: spacing[4],
    borderRadius: borderRadius.md,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    transitionDuration: transitions.duration.normal,
  },
  roadmap: {
    phaseBadgeGap: spacing[2],
    itemSpacing: spacing[4],
    itemGap: spacing[4],
    iconSize: '1.25rem',
  }
};
