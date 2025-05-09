
# Design System Documentation

## Overview

This design system provides a consistent framework for building UI components in our application. It includes:
- Color tokens
- Typography settings
- Spacing guidelines
- Component styling
- Phase-specific design patterns

## Core Files

- **`DesignTokens.ts`**: Contains all design tokens (colors, typography, spacing, etc.)
- **`ThemeProvider.tsx`**: Context provider to make tokens available throughout the app
- **`ThemeUtils.ts`**: Helper functions and hooks for working with the design system

## Usage Examples

### Basic Theme Access

```tsx
import { useTheme } from '@/styles/theme/ThemeProvider';

const MyComponent = () => {
  const theme = useTheme();
  
  return (
    <div style={{ color: theme.colors.primary[500] }}>
      Styled with theme tokens
    </div>
  );
};
```

### Phase Styling

```tsx
import { usePhaseStyles } from '@/styles/theme/ThemeUtils';

const PhaseComponent = ({ phase }) => {
  const styles = usePhaseStyles(phase);
  
  return (
    <div className={styles.cardClasses}>
      <Badge className={styles.badgeClasses}>Phase {phase}</Badge>
      <div style={{ color: styles.color }}>
        This content uses phase-specific styling
      </div>
    </div>
  );
};
```

## Available Hooks

### `useTheme()`

Provides access to all design tokens defined in `DesignTokens.ts`.

### `usePhaseStyles(phase)`

Returns phase-specific styling information:

- `color`: Base color for the phase
- `lightColor`: Light version of the phase color
- `darkColor`: Dark version of the phase color
- `badgeClasses`: Tailwind classes for badges
- `cardClasses`: Tailwind classes for cards
- `iconName`: Name of the icon to use (e.g., 'shield-check')
- `phaseName`: Formatted phase name
- `timePeriod`: Time period string for the phase

## Style Guide

A complete Style Guide page is available at `/style-guide` that showcases all components, colors, and styles from the design system.
