
import type { Meta, StoryObj } from '@storybook/react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Badge } from './badge';
import { 
  Shield, 
  TrendingUp, 
  Zap, 
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign 
} from 'lucide-react';

const meta: Meta<typeof Card> = {
  title: 'Quantum UI/Card',
  component: Card,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Quantum card component for displaying grouped content in security dashboards, financial interfaces, and data visualizations.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="w-[350px]">
      <CardHeader>
        <CardTitle>Quantum Card</CardTitle>
        <CardDescription>A basic card component for quantum interfaces</CardDescription>
      </CardHeader>
      <CardContent>
        <p>This is the card content area where information is displayed.</p>
      </CardContent>
      <CardFooter>
        <Button>Action</Button>
      </CardFooter>
    </Card>
  ),
};

export const SecurityStatus: Story = {
  render: () => (
    <Card className="w-[350px]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Security Status</CardTitle>
        <Shield className="h-4 w-4 text-green-600" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-green-600">SECURE</div>
        <div className="flex items-center space-x-2 mt-2">
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Quantum Encrypted
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          All connections secured with quantum-grade encryption
        </p>
      </CardContent>
    </Card>
  ),
};

export const FinancialSummary: Story = {
  render: () => (
    <Card className="w-[350px]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
        <DollarSign className="h-4 w-4 text-blue-600" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">$45,231.89</div>
        <div className="flex items-center space-x-2 mt-2">
          <TrendingUp className="h-3 w-3 text-green-600" />
          <span className="text-xs text-green-600">+20.1% from last month</span>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Based on verified quantum transactions
        </p>
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full">View Details</Button>
      </CardFooter>
    </Card>
  ),
};

export const QuantumMetrics: Story = {
  render: () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Quantum Coherence</CardTitle>
          <Zap className="h-4 w-4 text-yellow-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">98.7%</div>
          <Badge variant="secondary" className="mt-2">Optimal</Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Network Latency</CardTitle>
          <Clock className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">12ms</div>
          <Badge variant="secondary" className="mt-2 bg-green-100 text-green-800">Excellent</Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Threat Level</CardTitle>
          <AlertCircle className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">LOW</div>
          <Badge variant="secondary" className="mt-2 bg-green-100 text-green-800">All Clear</Badge>
        </CardContent>
      </Card>
    </div>
  ),
};

export const AlertCard: Story = {
  render: () => (
    <Card className="w-[350px] border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-red-800">
          <AlertCircle className="h-5 w-5" />
          <span>Security Alert</span>
        </CardTitle>
        <CardDescription className="text-red-600">
          Suspicious activity detected in quantum layer
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="text-sm text-red-700">
            <strong>Threat Type:</strong> Unauthorized access attempt
          </div>
          <div className="text-sm text-red-700">
            <strong>Severity:</strong> High
          </div>
        </div>
      </CardContent>
      <CardFooter className="space-x-2">
        <Button variant="destructive" size="sm">Block Threat</Button>
        <Button variant="outline" size="sm">Investigate</Button>
      </CardFooter>
    </Card>
  ),
};
