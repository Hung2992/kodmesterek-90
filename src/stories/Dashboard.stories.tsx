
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
  title: 'Quantum Design System/Dashboard',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Complete quantum security dashboard showcasing real-time monitoring, financial operations, and system status.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const SecurityDashboard: Story = {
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
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Complete quantum security dashboard with status cards, metrics, and real-time monitoring.',
      },
    },
  },
};
