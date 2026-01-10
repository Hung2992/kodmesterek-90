import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Clock,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Zap,
  Shield
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RechartsPie,
  Pie,
  Cell,
  Legend
} from "recharts";

// Mock data for AI predictions
const paymentPredictions = [
  { invoice: "KV-2026-001", amount: 1200000, probability: 0.95, risk: "low", daysToPayment: 3 },
  { invoice: "KV-2026-002", amount: 850000, probability: 0.78, risk: "medium", daysToPayment: 7 },
  { invoice: "KV-2026-003", amount: 2400000, probability: 0.45, risk: "high", daysToPayment: 15 },
  { invoice: "KV-2026-004", amount: 560000, probability: 0.92, risk: "low", daysToPayment: 2 },
  { invoice: "KV-2026-005", amount: 1800000, probability: 0.65, risk: "medium", daysToPayment: 10 },
];

const zooScoreHistory = [
  { month: "Aug", score: 72 },
  { month: "Sep", score: 75 },
  { month: "Okt", score: 78 },
  { month: "Nov", score: 82 },
  { month: "Dec", score: 85 },
  { month: "Jan", score: 88 },
];

const featureImportance = [
  { name: "Fizetési előzmények", value: 35, color: "hsl(var(--primary))" },
  { name: "Zoo Score", value: 25, color: "hsl(var(--secondary))" },
  { name: "Számla összeg", value: 20, color: "hsl(var(--accent))" },
  { name: "Ügyfél aktivitás", value: 12, color: "hsl(210, 80%, 60%)" },
  { name: "Szezonalitás", value: 8, color: "hsl(280, 70%, 60%)" },
];

const riskDistribution = [
  { name: "Alacsony", value: 65, color: "hsl(142, 76%, 36%)" },
  { name: "Közepes", value: 25, color: "hsl(45, 93%, 47%)" },
  { name: "Magas", value: 10, color: "hsl(0, 84%, 60%)" },
];

export function AIDashboard() {
  const [zooScore, setZooScore] = useState(88);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnimatedScore((prev) => {
        if (prev >= zooScore) {
          clearInterval(timer);
          return zooScore;
        }
        return prev + 1;
      });
    }, 20);
    return () => clearInterval(timer);
  }, [zooScore]);

  const getZooLevel = (score: number) => {
    if (score >= 90) return { level: "Prime", color: "bg-green-500", textColor: "text-green-500" };
    if (score >= 70) return { level: "Stable", color: "bg-yellow-500", textColor: "text-yellow-500" };
    if (score >= 40) return { level: "Risk", color: "bg-orange-500", textColor: "text-orange-500" };
    return { level: "Restricted", color: "bg-red-500", textColor: "text-red-500" };
  };

  const zooLevel = getZooLevel(zooScore);

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case "low":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Alacsony</Badge>;
      case "medium":
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Közepes</Badge>;
      case "high":
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Magas</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI Dashboard
            </h2>
            <p className="text-muted-foreground text-sm">Kintlévőség előrejelzés & Zoo Score</p>
          </div>
        </div>
        <Badge variant="outline" className="text-xs gap-1">
          <Activity className="h-3 w-3" />
          Valós idejű
        </Badge>
      </div>

      {/* Main KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Zoo Score Card */}
        <Card className="col-span-1 md:col-span-2 border-purple-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="h-5 w-5 text-purple-500" />
              Zoo Score
            </CardTitle>
            <CardDescription>Kvantom megbízhatósági pontszám</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-muted"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${(animatedScore / 100) * 352} 352`}
                    className={zooLevel.textColor}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className={`text-3xl font-bold ${zooLevel.textColor}`}>{animatedScore}</span>
                  <span className="text-xs text-muted-foreground">/ 100</span>
                </div>
              </div>
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${zooLevel.color}`} />
                  <span className="font-semibold">{zooLevel.level}</span>
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    +6 pont az elmúlt hónapban
                  </p>
                  <p className="flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Cél: 95+ (Prime státusz)
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="border-green-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Sikeres előrejelzés
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">94.2%</div>
            <p className="text-xs text-muted-foreground mt-1">Elmúlt 30 nap</p>
          </CardContent>
        </Card>

        <Card className="border-blue-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              Átl. fizetési idő
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-500">8.3 nap</div>
            <p className="text-xs text-muted-foreground mt-1">
              <TrendingDown className="h-3 w-3 inline text-green-500" /> -2.1 nap
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different views */}
      <Tabs defaultValue="predictions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="predictions" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Előrejelzések
          </TabsTrigger>
          <TabsTrigger value="explainability" className="gap-2">
            <PieChart className="h-4 w-4" />
            SHAP Elemzés
          </TabsTrigger>
          <TabsTrigger value="trends" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Trendek
          </TabsTrigger>
        </TabsList>

        {/* Predictions Tab */}
        <TabsContent value="predictions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Fizetési előrejelzések</CardTitle>
              <CardDescription>AI-alapú kintlévőség valószínűség</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentPredictions.map((pred) => (
                  <div
                    key={pred.invoice}
                    className="flex items-center justify-between p-4 rounded-lg bg-card/50 border"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-sm font-mono">{pred.invoice}</div>
                      <div className="text-sm text-muted-foreground">
                        {(pred.amount).toLocaleString("hu-HU")} Ft
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-32">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Valószínűség</span>
                          <span className="font-medium">{Math.round(pred.probability * 100)}%</span>
                        </div>
                        <Progress
                          value={pred.probability * 100}
                          className={`h-2 ${
                            pred.probability >= 0.8
                              ? "[&>div]:bg-green-500"
                              : pred.probability >= 0.6
                              ? "[&>div]:bg-yellow-500"
                              : "[&>div]:bg-red-500"
                          }`}
                        />
                      </div>
                      {getRiskBadge(pred.risk)}
                      <div className="text-xs text-muted-foreground w-16 text-right">
                        {pred.daysToPayment} nap
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SHAP Explainability Tab */}
        <TabsContent value="explainability" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-500" />
                  Feature Importance (SHAP)
                </CardTitle>
                <CardDescription>Mely tényezők befolyásolják a döntést</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {featureImportance.map((feature) => (
                    <div key={feature.name} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{feature.name}</span>
                        <span className="font-medium">{feature.value}%</span>
                      </div>
                      <Progress value={feature.value} className="h-3" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-5 w-5 text-blue-500" />
                  Kockázat eloszlás
                </CardTitle>
                <CardDescription>Számlák kockázati kategóriái</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <RechartsPie>
                    <Pie
                      data={riskDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {riskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </RechartsPie>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Zoo Score Trend</CardTitle>
              <CardDescription>Megbízhatósági pontszám alakulása</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={zooScoreHistory}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis domain={[0, 100]} className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
