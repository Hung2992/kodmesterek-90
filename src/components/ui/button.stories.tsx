
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { Button } from './button';
import { 
  Download, 
  Shield, 
  Zap, 
  Lock, 
  TrendingUp,
  AlertTriangle 
} from 'lucide-react';

const meta: Meta<typeof Button> = {
  title: 'Quantum UI/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Quantum-grade button component with security-focused variants and quantum-optimized interactions. Supports all standard button variants with enhanced accessibility for financial interfaces.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'],
    },
    size: {
      control: { type: 'select' },
      options: ['default', 'sm', 'lg', 'icon'],
    },
    disabled: {
      control: 'boolean',
    },
  },
  args: { onClick: fn() },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'Quantum Button',
  },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button variant="default">Default</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'All available button variants optimized for different contexts in quantum security interfaces.',
      },
    },
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button size="sm">Small</Button>
      <Button size="default">Default</Button>
      <Button size="lg">Large</Button>
      <Button size="icon">
        <Shield className="h-4 w-4" />
      </Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Button sizes for different interface contexts, from compact security panels to prominent CTAs.',
      },
    },
  },
};

export const SecurityActions: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button className="bg-green-600 hover:bg-green-700">
        <Shield className="mr-2 h-4 w-4" />
        Secure Connection
      </Button>
      <Button variant="destructive">
        <AlertTriangle className="mr-2 h-4 w-4" />
        Emergency Stop
      </Button>
      <Button variant="outline">
        <Lock className="mr-2 h-4 w-4" />
        Encrypt Data
      </Button>
      <Button variant="secondary">
        <Zap className="mr-2 h-4 w-4" />
        Quantum Boost
      </Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Security-focused button configurations with appropriate icons and color coding for quantum operations.',
      },
    },
  },
};

export const FinancialActions: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button className="bg-blue-600 hover:bg-blue-700">
        <TrendingUp className="mr-2 h-4 w-4" />
        Execute Transaction
      </Button>
      <Button variant="outline">
        <Download className="mr-2 h-4 w-4" />
        Export Report
      </Button>
      <Button variant="secondary">
        View Analytics
      </Button>
      <Button variant="ghost" size="sm">
        Quick Transfer
      </Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Financial interface buttons with appropriate styling for trading, reporting, and transaction management.',
      },
    },
  },
};

export const LoadingState: Story = {
  render: () => (
    <div className="flex gap-4">
      <Button disabled>
        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-foreground" />
        Processing...
      </Button>
      <Button variant="outline" disabled>
        <div className="mr-2 h-4 w-4 animate-pulse rounded-full bg-current" />
        Authenticating...
      </Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Loading states for quantum operations and security processes that require user feedback.',
      },
    },
  },
};

export const Accessibility: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Button aria-label="Secure quantum connection with 256-bit encryption">
          <Shield className="mr-2 h-4 w-4" />
          Connect Securely
        </Button>
        <Button 
          variant="destructive" 
          aria-describedby="emergency-help"
          title="Emergency stop will halt all quantum operations immediately"
        >
          <AlertTriangle className="mr-2 h-4 w-4" />
          Emergency Stop
        </Button>
      </div>
      <div id="emergency-help" className="text-sm text-gray-600">
        Use emergency stop only when immediate halt of all operations is required.
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Accessibility-enhanced buttons with proper ARIA labels and descriptions for security-critical actions.',
      },
    },
  },
};
