import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { 
  AreaChart, Area, LineChart, Line, BarChart, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Brain, 
  Target, 
  Zap,
  AlertTriangle,
  DollarSign,
  Users,
  Activity
} from 'lucide-react';

// Predictive analytics data
const revenueForecost = [
  { month: 'Jan', actual: 1120, predicted: 1100, lower: 1000, upper: 1200 },
  { month: 'Feb', actual: 1450, predicted: 1400, lower: 1300, upper: 1500 },
  { month: 'Mar', actual: 1890, predicted: 1850, lower: 1700, upper: 2000 },
  { month: 'Apr', actual: null, predicted: 2200, lower: 2000, upper: 2400 },
  { month: 'May', actual: null, predicted: 2650, lower: 2400, upper: 2900 },
  { month: 'Jun', actual: null, predicted: 3100, lower: 2800, upper: 3400 },
];

const riskScoreData = [
  { category: 'Fraud Risk', score: 0.12, trend: 'down', change: -8 },
  { category: 'Chargeback Risk', score: 0.18, trend: 'up', change: 3 },
  { category: 'Operational Risk', score: 0.08, trend: 'down', change: -12 },
  { category: 'Compliance Risk', score: 0.05, trend: 'stable', change: 0 },
  { category: 'Market Risk', score: 0.22, trend: 'up', change: 5 },
];

const anomalyData = [
  { time: '00:00', transactions: 120, anomalyScore: 0.02 },
  { time: '04:00', transactions: 45, anomalyScore: 0.01 },
  { time: '08:00', transactions: 380, anomalyScore: 0.05 },
  { time: '12:00', transactions: 520, anomalyScore: 0.03 },
  { time: '16:00', transactions: 490, anomalyScore: 0.08 },
  { time: '20:00', transactions: 310, anomalyScore: 0.92 }, // Anomaly!
  { time: '23:00', transactions: 180, anomalyScore: 0.04 },
];

const chartConfig = {
  revenue: {
    actual: { label: "Tényleges", theme: { light: "#3b82f6", dark: "#60a5fa" } },
    predicted: { label: "Előrejelzés", theme: { light: "#8b5cf6", dark: "#a78bfa" } },
  },
  anomaly: {
    transactions: { label: "Tranzakciók", theme: { light: "#3b82f6", dark: "#60a5fa" } },
    anomalyScore: { label: "Anomália", theme: { light: "#ef4444", dark: "#f87171" } },
  }
};

export function QuantumAnalytics() {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-4">
        <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Prediction Accuracy</CardTitle>
            <Brain className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">94.8%</div>
            <div className="flex items-center text-xs text-green-600">
              <TrendingUp className="h-3 w-3 mr-1" />
              +2.3% vs előző hónap
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Q2 Revenue Forecast</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€7.95M</div>
            <div className="flex items-center text-xs text-green-600">
              <TrendingUp className="h-3 w-3 mr-1" />
              +18% YoY növekedés
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Risk Score</CardTitle>
            <Target className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.13</div>
            <p className="text-xs text-muted-foreground">Aggregált kockázati szint</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Detected Anomalies</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">Elmúlt 24 óra</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Revenue Forecast */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-purple-600" />
              Revenue Forecast (AI Prediction)
            </CardTitle>
            <CardDescription>6 hónapos előrejelzés konfidencia intervallummal</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ChartContainer config={chartConfig.revenue}>
              <AreaChart data={revenueForecost}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="upper" 
                  stroke="transparent" 
                  fill="#8b5cf620" 
                  name="Upper Bound"
                />
                <Area 
                  type="monotone" 
                  dataKey="lower" 
                  stroke="transparent" 
                  fill="#ffffff" 
                  name="Lower Bound"
                />
                <Line 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke="#8b5cf6" 
                  strokeDasharray="5 5"
                  name="Előrejelzés"
                />
                <Line 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Tényleges"
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Anomaly Detection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-red-600" />
              Real-Time Anomaly Detection
            </CardTitle>
            <CardDescription>Tranzakciók és anomália score 24 órás időszakra</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ChartContainer config={chartConfig.anomaly}>
              <LineChart data={anomalyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" domain={[0, 1]} />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar 
                  yAxisId="left"
                  dataKey="transactions" 
                  fill="#3b82f6" 
                  name="Tranzakciók"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="anomalyScore" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  dot={{ fill: '#ef4444' }}
                  name="Anomália Score"
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Risk Scoring Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            AI Risk Scoring
          </CardTitle>
          <CardDescription>Kategóriánkénti kockázati pontszámok és trendek</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-5">
            {riskScoreData.map((risk, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{risk.category}</span>
                  <div className={`flex items-center text-xs ${
                    risk.trend === 'down' ? 'text-green-600' : 
                    risk.trend === 'up' ? 'text-red-600' : 'text-gray-500'
                  }`}>
                    {risk.trend === 'down' ? (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    ) : risk.trend === 'up' ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : null}
                    {risk.change !== 0 ? `${risk.change > 0 ? '+' : ''}${risk.change}%` : 'Stabil'}
                  </div>
                </div>
                <div className="text-2xl font-bold mb-2">{(risk.score * 100).toFixed(0)}%</div>
                <Progress 
                  value={risk.score * 100} 
                  className={`h-2 ${
                    risk.score > 0.2 ? '[&>div]:bg-red-500' : 
                    risk.score > 0.1 ? '[&>div]:bg-amber-500' : '[&>div]:bg-green-500'
                  }`}
                />
                <Badge 
                  variant={risk.score > 0.2 ? 'destructive' : risk.score > 0.1 ? 'default' : 'secondary'}
                  className="mt-2"
                >
                  {risk.score > 0.2 ? 'High' : risk.score > 0.1 ? 'Medium' : 'Low'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
