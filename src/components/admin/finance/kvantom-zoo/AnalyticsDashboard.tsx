import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Brain,
  AlertTriangle,
  Lightbulb,
  Target
} from "lucide-react";

interface Transaction {
  id: string;
  amount: number;
  currency: string;
  status: string;
  tier: string | null;
  created_at: string;
}

interface AnalyticsDashboardProps {
  transactions: Transaction[];
}

// Mock predictive data - 2026 Q1 előrejelzés
const predictiveData = [
  { month: "Feb 2026", actual: null, predicted: 3200000 },
  { month: "Már 2026", actual: null, predicted: 3500000 },
  { month: "Ápr 2026", actual: null, predicted: 3800000 },
];

const insights = [
  { type: "growth", title: "Növekedési trend", description: "A bevétel 15%-kal nőtt az előző hónaphoz képest", icon: <TrendingUp className="h-4 w-4" /> },
  { type: "warning", title: "Szezonális csökkenés", description: "Várható 10% csökkenés decemberben a múlt évi adatok alapján", icon: <AlertTriangle className="h-4 w-4" /> },
  { type: "opportunity", title: "Cross-sell lehetőség", description: "250 ügyfél alkalmas prémium csomagra", icon: <Lightbulb className="h-4 w-4" /> },
];

const COLORS = ['#22c55e', '#ef4444', '#a855f7', '#3b82f6', '#f59e0b'];

export function AnalyticsDashboard({ transactions }: AnalyticsDashboardProps) {
  // Generate historical data - 2025 H2 + 2026 Jan
  const historicalData = useMemo(() => {
    const months = ['Aug 2025', 'Szep 2025', 'Okt 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026'];
    return months.map((month, i) => ({
      month,
      actual: 1800000 + Math.random() * 1500000 + (i * 150000),
      predicted: null as number | null
    }));
  }, []);

  const chartData = [...historicalData, ...predictiveData];

  // Category breakdown
  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    transactions.forEach(tx => {
      const category = tx.tier || 'Egyéb';
      if (tx.amount > 0) {
        categories[category] = (categories[category] || 0) + tx.amount;
      }
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  // KPIs
  const kpis = useMemo(() => {
    const income = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
    const avgTransaction = transactions.length > 0 ? income / transactions.filter(t => t.amount > 0).length : 0;
    const growthRate = 15.3; // Mock
    
    return { income, expense, avgTransaction, growthRate };
  }, [transactions]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background/95 backdrop-blur border border-purple-500/30 rounded-lg p-3 shadow-xl">
          <p className="font-semibold text-purple-400 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            entry.value && (
              <p key={index} style={{ color: entry.color }} className="text-sm">
                {entry.name}: {entry.value.toLocaleString("hu-HU")} Ft
              </p>
            )
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500">
          <BarChart3 className="h-6 w-6 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold">Valósidejű Analytics</h3>
          <p className="text-muted-foreground text-sm">Prediktív elemzés és előrejelzés</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-green-500/20">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Átlag tranzakció
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-400">
              {kpis.avgTransaction.toLocaleString("hu-HU", { maximumFractionDigits: 0 })} Ft
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-500/20">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Növekedési ráta
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-400">+{kpis.growthRate}%</p>
          </CardContent>
        </Card>

        <Card className="border-purple-500/20">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              Predikció (3 hó)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-purple-400">
              {((predictiveData.reduce((s, d) => s + d.predicted, 0)) / 1000000).toFixed(1)}M Ft
            </p>
          </CardContent>
        </Card>

        <Card className="border-orange-500/20">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              AI Insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-orange-400">{insights.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Predictive Chart */}
      <Card className="border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            Bevétel előrejelzés
          </CardTitle>
          <CardDescription>Historikus adatok és AI predikció</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="predictedGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="month" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="actual" 
                name="Tényleges"
                stroke="#22c55e" 
                fillOpacity={1}
                fill="url(#actualGradient)"
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="predicted" 
                name="Előrejelzés"
                stroke="#a855f7" 
                fillOpacity={1}
                fill="url(#predictedGradient)"
                strokeWidth={2}
                strokeDasharray="5 5"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <Card className="border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-lg">Bevétel kategóriánként</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value.toLocaleString("hu-HU")} Ft`} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                Nincs elegendő adat
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Insights */}
        <Card className="border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-500" />
              AI Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {insights.map((insight, i) => (
                <div 
                  key={i}
                  className={`p-4 rounded-xl border ${
                    insight.type === 'growth' ? 'border-green-500/30 bg-green-500/5' :
                    insight.type === 'warning' ? 'border-yellow-500/30 bg-yellow-500/5' :
                    'border-blue-500/30 bg-blue-500/5'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`p-1.5 rounded-lg ${
                      insight.type === 'growth' ? 'bg-green-500/20 text-green-400' :
                      insight.type === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {insight.icon}
                    </div>
                    <span className="font-medium">{insight.title}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{insight.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
