
import type { Meta, StoryObj } from '@storybook/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  Zap, 
  TrendingUp, 
  Lock, 
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign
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

export const QuantumDashboard: Story = {
  render: () => (
    <div className="p-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quantum Security Dashboard</h1>
            <p className="text-gray-600">Real-time monitoring of quantum systems and financial operations</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline">
              <Shield className="mr-2 h-4 w-4" />
              Security Report
            </Button>
            <Button>
              <Zap className="mr-2 h-4 w-4" />
              Quantum Boost
            </Button>
          </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Security Status</CardTitle>
              <Shield className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">SECURE</div>
              <Badge variant="secondary" className="mt-2 bg-green-100 text-green-800">
                <CheckCircle className="w-3 h-3 mr-1" />
                Quantum Encrypted
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Network Performance</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12ms</div>
              <Progress value={92} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-1">92% efficiency</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue Today</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$12,847</div>
              <div className="flex items-center mt-2">
                <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                <span className="text-xs text-green-600">+15.3%</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Threat Level</CardTitle>
              <AlertTriangle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">LOW</div>
              <Badge variant="secondary" className="mt-2 bg-green-100 text-green-800">
                All Systems Clear
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quantum Operations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-yellow-600" />
                <span>Quantum Operations</span>
              </CardTitle>
              <CardDescription>
                Real-time quantum computing and encryption status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Quantum Coherence</span>
                  <span className="font-mono text-sm">98.7%</span>
                </div>
                <Progress value={98.7} className="h-2" />
                
                <div className="flex justify-between items-center">
                  <span className="text-sm">Entanglement Stability</span>
                  <span className="font-mono text-sm">95.2%</span>
                </div>
                <Progress value={95.2} className="h-2" />
                
                <div className="flex justify-between items-center">
                  <span className="text-sm">Error Correction</span>
                  <span className="font-mono text-sm">99.1%</span>
                </div>
                <Progress value={99.1} className="h-2" />
              </div>
              
              <div className="pt-4 border-t space-y-2">
                <Button variant="outline" className="w-full">
                  <Lock className="mr-2 h-4 w-4" />
                  Enhance Security Protocol
                </Button>
                <Button variant="secondary" className="w-full">
                  Run Quantum Diagnostics
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Financial Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <span>Financial Overview</span>
              </CardTitle>
              <CardDescription>
                Transaction monitoring and revenue analytics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Daily Volume</p>
                  <p className="text-lg font-bold">$247,893</p>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    +12.4%
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Transactions</p>
                  <p className="text-lg font-bold">1,247</p>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    +8.7%
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Revenue Goal</span>
                  <span className="text-sm">$350,000</span>
                </div>
                <Progress value={70.8} className="h-3" />
                <p className="text-xs text-muted-foreground">70.8% of monthly target achieved</p>
              </div>
              
              <div className="pt-4 border-t space-y-2">
                <Button className="w-full">
                  <DollarSign className="mr-2 h-4 w-4" />
                  Execute High-Value Transaction
                </Button>
                <Button variant="outline" className="w-full">
                  Generate Financial Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alert Banner */}
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div className="flex-1">
                <p className="text-sm font-medium text-yellow-800">
                  Scheduled Quantum Maintenance
                </p>
                <p className="text-xs text-yellow-600">
                  System maintenance window: 02:00 - 04:00 UTC. All quantum operations will continue with backup protocols.
                </p>
              </div>
              <Button variant="outline" size="sm">
                Acknowledge
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Complete quantum security dashboard showcasing the entire design system working together. Perfect for investor demos and technical showcases.',
      },
    },
  },
};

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
