
import type { Preview } from '@storybook/react';
import '../src/index.css';

// Quantum design system viewports for responsive testing
const quantumViewports = {
  quantumMobile: {
    name: 'Quantum Mobile',
    styles: {
      width: '375px',
      height: '667px',
    },
  },
  quantumTablet: {
    name: 'Quantum Tablet',
    styles: {
      width: '768px',
      height: '1024px',
    },
  },
  quantumDesktop: {
    name: 'Quantum Desktop',
    styles: {
      width: '1440px',
      height: '900px',
    },
  },
  quantumUltrawide: {
    name: 'Quantum Ultrawide',
    styles: {
      width: '2560px',
      height: '1440px',
    },
  },
};

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    docs: {
      toc: true,
      source: {
        state: 'open',
      },
    },
    viewport: {
      viewports: {
        ...quantumViewports,
      },
      defaultViewport: 'quantumDesktop',
    },
    backgrounds: {
      default: 'quantum-light',
      values: [
        {
          name: 'quantum-light',
          value: '#ffffff',
        },
        {
          name: 'quantum-dark',
          value: '#0f172a',
        },
        {
          name: 'quantum-security',
          value: '#1e293b',
        },
      ],
    },
    // Add layout options for quantum interfaces
    layout: 'centered',
  },
  globalTypes: {
    theme: {
      description: 'Quantum theme for components',
      defaultValue: 'light',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: ['light', 'dark', 'quantum-security'],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme || 'light';
      
      return (
        <div 
          className={theme === 'dark' ? 'dark' : ''}
          style={{
            background: theme === 'quantum-security' ? '#1e293b' : 'transparent',
            minHeight: '100vh',
            padding: '1rem',
          }}
        >
          <Story />
        </div>
      );
    },
  ],
};

export default preview;
