
import React, { createContext, useContext, ReactNode } from 'react';
import * as tokens from './DesignTokens';

// ThemeContext interfész definiálása
interface ThemeContextType {
  colors: typeof tokens.colors;
  typography: typeof tokens.typography;
  spacing: typeof tokens.spacing;
  shadows: typeof tokens.shadows;
  borderRadius: typeof tokens.borderRadius;
  transitions: typeof tokens.transitions;
  breakpoints: typeof tokens.breakpoints;
  componentStyles: typeof tokens.componentStyles;
}

// ThemeContext létrehozása az összes dizájn token-nel
const ThemeContext = createContext<ThemeContextType>({
  colors: tokens.colors,
  typography: tokens.typography,
  spacing: tokens.spacing,
  shadows: tokens.shadows,
  borderRadius: tokens.borderRadius,
  transitions: tokens.transitions,
  breakpoints: tokens.breakpoints,
  componentStyles: tokens.componentStyles,
});

// ThemeProvider komponens, ami a context-et biztosítja
export const ThemeProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  // Itt lehetne további konfiguráció, pl. dinamikus téma váltás, stb.
  const theme = {
    colors: tokens.colors,
    typography: tokens.typography,
    spacing: tokens.spacing,
    shadows: tokens.shadows,
    borderRadius: tokens.borderRadius,
    transitions: tokens.transitions,
    breakpoints: tokens.breakpoints,
    componentStyles: tokens.componentStyles,
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

// Hook a theme használatához
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
