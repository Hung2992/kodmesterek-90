
import React, { createContext, useContext, ReactNode } from 'react';
import * as tokens from './DesignTokens';

// ThemeContext interface definition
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

// Create ThemeContext with all design tokens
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

// ThemeProvider component that provides the context
export const ThemeProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  // Here we could add dynamic theme switching, etc. in the future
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

// Hook for using the theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
