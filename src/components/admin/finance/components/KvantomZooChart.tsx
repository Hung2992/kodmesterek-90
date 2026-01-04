import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend,
  CartesianGrid
} from "recharts";
import { startOfMonth, endOfMonth, addMonths, subMonths, format } from "date-fns";
import { hu } from "date-fns/locale";
import { ChevronLeft, ChevronRight, TrendingUp, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Transaction {
  id: string;
  amount: number;
  currency: string;
  status: string;
  tier: string | null;
  created_at: string;
}

interface KvantomZooChartProps {
  transactions: Transaction[];
}

export function KvantomZooChart({ transactions }: KvantomZooChartProps) {
  const { toast } = useToast();
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const handlePrevMonth = () => setSelectedMonth(subMonths(selectedMonth, 1));
  const handleNextMonth = () => setSelectedMonth(addMonths(selectedMonth, 1));

  const chartData = useMemo(() => {
    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(selectedMonth);

    return Array.from({ length: monthEnd.getDate() }, (_, i) => {
      const day = i + 1;
      const dailyTx = transactions.filter(tx => {
        const d = new Date(tx.created_at);
        return d >= monthStart && d <= monthEnd && d.getDate() === day;
      });

      const income = dailyTx.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
      const expense = dailyTx.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
      const balance = income - expense;

      return { day, income, expense, balance };
    });
  }, [transactions, selectedMonth]);

  const monthlyTotals = useMemo(() => {
    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(selectedMonth);
    
    const monthTx = transactions.filter(tx => {
      const d = new Date(tx.created_at);
      return d >= monthStart && d <= monthEnd;
    });

    const income = monthTx.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const expense = monthTx.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

    return { income, expense, balance: income - expense, count: monthTx.length };
  }, [transactions, selectedMonth]);

  const exportChartAsSvg = () => {
    const monthName = format(selectedMonth, "yyyy-MM");
    const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" style="background: #0a0a0a;">
  <defs>
    <linearGradient id="incomeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#22c55e;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#16a34a;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="expenseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#ef4444;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#dc2626;stop-opacity:1" />
    </linearGradient>
  </defs>
  <text x="400" y="30" fill="#a855f7" font-size="18" font-weight="bold" text-anchor="middle">
    Kvantom-Zoo Finance - ${format(selectedMonth, "MMMM yyyy", { locale: hu })}
  </text>
  <text x="400" y="50" fill="#888" font-size="12" text-anchor="middle">
    Bevétel: +${monthlyTotals.income.toLocaleString("hu-HU")} Ft | Kiadás: -${monthlyTotals.expense.toLocaleString("hu-HU")} Ft | Egyenleg: ${monthlyTotals.balance.toLocaleString("hu-HU")} Ft
  </text>
  ${chartData.map((d, i) => {
    const barWidth = 20;
    const gap = 5;
    const x = 50 + i * (barWidth + gap);
    const maxValue = Math.max(...chartData.map(c => Math.max(c.income, c.expense, 1)));
    const scale = 300 / maxValue;
    
    return `
      <rect x="${x}" y="${400 - d.income * scale}" width="${barWidth/2}" height="${d.income * scale}" fill="url(#incomeGrad)" rx="3"/>
      <rect x="${x + barWidth/2}" y="${400 - d.expense * scale}" width="${barWidth/2}" height="${d.expense * scale}" fill="url(#expenseGrad)" rx="3"/>
      <text x="${x + barWidth/2}" y="420" fill="#666" font-size="8" text-anchor="middle">${d.day}</text>
    `;
  }).join('')}
  <text x="400" y="480" fill="#666" font-size="10" text-anchor="middle">
    Generálva: ${format(new Date(), "yyyy.MM.dd HH:mm", { locale: hu })} • Kvantom-Zoo Finance v1.0
  </text>
</svg>`;

    const blob = new Blob([svgContent], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kvantom-zoo-chart-${monthName}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({ 
      title: "📊 Grafikon exportálva!", 
      description: "SVG formátumban mentve" 
    });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background/95 backdrop-blur border border-purple-500/30 rounded-lg p-3 shadow-xl">
          <p className="font-semibold text-purple-400 mb-2">{label}. nap</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: {entry.value.toLocaleString("hu-HU")} Ft
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="border-purple-500/20" id="monthlyChart">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-purple-500" />
            <CardTitle>Havi pénzügyi áttekintés</CardTitle>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={exportChartAsSvg}
            className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
        <CardDescription>Bevétel, kiadás és egyenleg napi bontásban</CardDescription>
        
        {/* Month Selector */}
        <div className="flex items-center justify-center gap-4 mt-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handlePrevMonth}
            className="border-purple-500/30 hover:bg-purple-500/10"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="font-semibold text-lg text-purple-400 min-w-[180px] text-center">
            {format(selectedMonth, "MMMM yyyy", { locale: hu })}
          </span>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleNextMonth}
            className="border-purple-500/30 hover:bg-purple-500/10"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Monthly Summary */}
        <div className="grid grid-cols-4 gap-4 mt-4">
          <div className="text-center p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-xs text-muted-foreground">Bevétel</p>
            <p className="text-lg font-bold text-green-400">+{monthlyTotals.income.toLocaleString("hu-HU")} Ft</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <p className="text-xs text-muted-foreground">Kiadás</p>
            <p className="text-lg font-bold text-red-400">-{monthlyTotals.expense.toLocaleString("hu-HU")} Ft</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
            <p className="text-xs text-muted-foreground">Egyenleg</p>
            <p className={`text-lg font-bold ${monthlyTotals.balance >= 0 ? 'text-purple-400' : 'text-red-400'}`}>
              {monthlyTotals.balance.toLocaleString("hu-HU")} Ft
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <p className="text-xs text-muted-foreground">Tranzakciók</p>
            <p className="text-lg font-bold text-blue-400">{monthlyTotals.count} db</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis 
              dataKey="day" 
              stroke="#888" 
              fontSize={12}
              tickFormatter={(value) => `${value}.`}
            />
            <YAxis 
              stroke="#888" 
              fontSize={12}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: 20 }}
              formatter={(value) => <span className="text-muted-foreground">{value}</span>}
            />
            <Bar 
              dataKey="income" 
              name="Bevétel" 
              fill="#22c55e" 
              radius={[4, 4, 0, 0]}
              maxBarSize={20}
            />
            <Bar 
              dataKey="expense" 
              name="Kiadás" 
              fill="#ef4444" 
              radius={[4, 4, 0, 0]}
              maxBarSize={20}
            />
            <Line 
              type="monotone" 
              dataKey="balance" 
              name="Egyenleg" 
              stroke="#a855f7" 
              strokeWidth={3}
              dot={{ r: 4, fill: "#a855f7" }}
              activeDot={{ r: 6, fill: "#a855f7", stroke: "#fff", strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
