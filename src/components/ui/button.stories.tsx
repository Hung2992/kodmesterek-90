
import type { Meta, StoryObj } from '@storybook/react';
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
    </div>
  ),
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
    </div>
  ),
};
