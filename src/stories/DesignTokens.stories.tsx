
import type { Meta, StoryObj } from '@storybook/react';
import { colors } from '@/styles/theme/tokens/colors';
import { spacing } from '@/styles/theme/tokens/spacing';

const meta: Meta = {
  title: 'Quantum Design System/Design Tokens',
  parameters: {
    docs: {
      description: {
        component: 'Core design tokens that power the Quantum2025Mind design system. These tokens ensure consistency across all interfaces and maintain our quantum-grade visual standards.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

// Color Tokens Story
export const Colors: Story = {
  render: () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold mb-4">🎨 Color Palette</h3>
        <p className="text-gray-600 mb-6">
          Quantum-grade colors designed for security interfaces, financial applications, and quantum computing displays.
        </p>
        
        {Object.entries(colors).map(([colorName, colorValue]) => {
          if (typeof colorValue === 'object' && colorValue !== null) {
            return (
              <div key={colorName} className="mb-6">
                <h4 className="text-lg font-semibold mb-3 capitalize">{colorName}</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {Object.entries(colorValue).map(([shade, hex]) => (
                    <div key={shade} className="text-center">
                      <div 
                        className="w-20 h-20 rounded-lg border shadow-sm mx-auto mb-2"
                        style={{ backgroundColor: hex }}
                      />
                      <div className="text-sm font-medium">{shade}</div>
                      <div className="text-xs text-gray-500 font-mono">{hex}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          } else {
            return (
              <div key={colorName} className="mb-4">
                <h4 className="text-lg font-semibold mb-2 capitalize">{colorName}</h4>
                <div className="flex items-center space-x-4">
                  <div 
                    className="w-16 h-16 rounded-lg border shadow-sm"
                    style={{ backgroundColor: colorValue }}
                  />
                  <div>
                    <div className="font-mono text-sm">{colorValue}</div>
                    <div className="text-xs text-gray-500">Single color token</div>
                  </div>
                </div>
              </div>
            );
          }
        })}
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Complete color palette including primary quantum blue, secondary aqua, accent orange, and specialized phase colors for roadmap visualization.',
      },
    },
  },
};

// Spacing Tokens Story
export const Spacing: Story = {
  render: () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold mb-4">📏 Spacing System</h3>
        <p className="text-gray-600 mb-6">
          Consistent spacing tokens based on a 4px grid system, optimized for quantum interfaces and financial data displays.
        </p>
        
        <div className="space-y-4">
          {Object.entries(spacing).map(([token, value]) => (
            <div key={token} className="flex items-center space-x-4 p-4 border rounded-lg">
              <div className="w-16 text-sm font-mono">{token}</div>
              <div className="w-16 text-sm text-gray-600">{value}</div>
              <div 
                className="bg-blue-500 h-4"
                style={{ width: value }}
              />
              <div className="text-sm text-gray-500">
                {parseFloat(value) * 16}px at 1rem = 16px
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Spacing tokens from 0.125rem (2px) to 20rem (320px), following a consistent mathematical progression for optimal visual hierarchy.',
      },
    },
  },
};

// Typography Preview
export const Typography: Story = {
  render: () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold mb-4">📝 Typography Scale</h3>
        <p className="text-gray-600 mb-6">
          Quantum-optimized typography for security interfaces, financial data, and technical documentation.
        </p>
        
        <div className="space-y-6">
          <div className="text-6xl font-bold">Quantum Heading 1</div>
          <div className="text-5xl font-bold">Quantum Heading 2</div>
          <div className="text-4xl font-semibold">Quantum Heading 3</div>
          <div className="text-3xl font-semibold">Quantum Heading 4</div>
          <div className="text-2xl font-medium">Quantum Heading 5</div>
          <div className="text-xl font-medium">Quantum Heading 6</div>
          
          <div className="space-y-3 pt-6 border-t">
            <div className="text-lg">Large body text for security alerts and important notifications</div>
            <div className="text-base">Regular body text for standard content and interface labels</div>
            <div className="text-sm">Small text for metadata, timestamps, and secondary information</div>
            <div className="text-xs">Extra small text for fine print and technical details</div>
          </div>
          
          <div className="space-y-3 pt-6 border-t">
            <div className="font-mono text-base">Monospace for code, transactions, and data</div>
            <div className="font-mono text-sm">TRANSACTION_HASH_12345ABCDEF</div>
            <div className="font-mono text-xs">QUANTUM_ENCRYPTION_KEY_STATUS: ACTIVE</div>
          </div>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Typography system optimized for readability in security contexts, with monospace options for technical data display.',
      },
    },
  },
};
