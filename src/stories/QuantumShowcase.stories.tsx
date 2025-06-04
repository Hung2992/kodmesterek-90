
import type { Meta, StoryObj } from '@storybook/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Zap, 
  TrendingUp,
  CheckCircle
} from 'lucide-react';

const meta: Meta = {
  title: 'Quantum Design System/Complete Showcase',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Complete showcase of the Quantum2025Mind design system in action. This demonstrates how components work together to create cohesive security and financial interfaces.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const InvestorDemo: Story = {
  render: () => (
    <div className="p-8 bg-white">
      <div className="max-w-6xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Quantum2025Mind Design System
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            World-class UI components built for quantum security, financial interfaces, and next-generation applications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-left">
            <CardHeader>
              <Shield className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Security First</CardTitle>
              <CardDescription>
                Every component designed with quantum-grade security principles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                256-bit Quantum Encryption
              </Badge>
            </CardContent>
          </Card>

          <Card className="text-left">
            <CardHeader>
              <Zap className="h-8 w-8 text-yellow-600 mb-2" />
              <CardTitle>Performance</CardTitle>
              <CardDescription>
                Sub-2s load times, less than 100ms interactions, 90+ Lighthouse scores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Quantum Optimized
              </Badge>
            </CardContent>
          </Card>

          <Card className="text-left">
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>Scale Ready</CardTitle>
              <CardDescription>
                Built for global deployment with quantum-scale architecture
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                Enterprise Grade
              </Badge>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Investment Highlights</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Automated visual regression testing</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>WCAG 2.1 AA accessibility compliance</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Comprehensive design token system</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Interactive component documentation</span>
            </div>
          </div>
        </div>

        <div className="flex justify-center space-x-4">
          <Button size="lg">
            <Shield className="mr-2 h-5 w-5" />
            Explore Security Features
          </Button>
          <Button variant="outline" size="lg">
            <TrendingUp className="mr-2 h-5 w-5" />
            View Financial Interfaces
          </Button>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Investor-ready showcase demonstrating the professional quality and enterprise readiness of the Quantum design system.',
      },
    },
  },
};
