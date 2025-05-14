
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUp, ArrowDown, CircleDollarSign, TrendingUp } from 'lucide-react';
import TransactionService from '@/services/transactionService';
import { TransactionType } from '@/types/transaction';

// Helper for formatting dates on charts
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return `${date.getMonth() + 1}/${date.getDate()}`;
};

// Helper to generate chart data from transactions
const generateChartData = (transactions: any[], period: 'daily' | 'weekly' | 'monthly') => {
  // For mock purposes, we'll just use the existing data and group it
  // In a real app, this would filter by date ranges
  
  // Group transactions by date (just use the day for this example)
  const groupedData: Record<string, { date: string, income: number, expense: number }> = {};
  
  transactions.forEach(transaction => {
    const date = transaction.timestamp.split('T')[0];
    if (!groupedData[date]) {
      groupedData[date] = { date, income: 0, expense: 0 };
    }
    
    if (transaction.type === 'income' || transaction.type === 'deposit') {
      groupedData[date].income += transaction.amount;
    } else if (transaction.type === 'expense' || transaction.type === 'withdrawal') {
      groupedData[date].expense += transaction.amount;
    }
  });
  
  // Convert to array for chart
  return Object.values(groupedData).map(item => ({
    ...item,
    date: formatDate(item.date)
  }));
};

export function FinancialDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    income: 0,
    expense: 0,
    balance: 0,
    pending: 0
  });
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await TransactionService.getAll();
        setTransactions(data);
        setSummary(TransactionService.getSummary());
        setChartData(generateChartData(data, period));
      } catch (error) {
        console.error("Hiba a tranzakciók betöltésekor:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [period]);

  const handlePeriodChange = (value: string) => {
    setPeriod(value as 'daily' | 'weekly' | 'monthly');
  };

  // Calculate transaction counts by type
  const transactionCounts = transactions.reduce((acc, transaction) => {
    const type = transaction.type as TransactionType;
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<TransactionType, number>);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Teljes bevétel
            </CardTitle>
            <ArrowUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-[100px]" />
            ) : (
              <>
                <div className="text-2xl font-bold">{summary.income.toLocaleString()} Ft</div>
                <p className="text-xs text-muted-foreground">
                  +{Math.round(summary.income * 0.12).toLocaleString()} Ft előző hónaphoz képest
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Összes kiadás
            </CardTitle>
            <ArrowDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-[100px]" />
            ) : (
              <>
                <div className="text-2xl font-bold">{summary.expense.toLocaleString()} Ft</div>
                <p className="text-xs text-muted-foreground">
                  +{Math.round(summary.expense * 0.05).toLocaleString()} Ft előző hónaphoz képest
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Egyenleg
            </CardTitle>
            <CircleDollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-[100px]" />
            ) : (
              <>
                <div className="text-2xl font-bold">{summary.balance.toLocaleString()} Ft</div>
                <p className="text-xs text-muted-foreground">
                  {summary.balance > 0 ? '+' : ''}{Math.round(summary.balance * 0.07).toLocaleString()} Ft előző hónaphoz képest
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Függőben lévő
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-[100px]" />
            ) : (
              <>
                <div className="text-2xl font-bold">{summary.pending.toLocaleString()} Ft</div>
                <p className="text-xs text-muted-foreground">
                  {transactionCounts.pending ? transactionCounts.pending : 0} tranzakció függőben
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Chart Section */}
      <Card className="col-span-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Pénzügyi elemzés</CardTitle>
              <CardDescription>Bevétel és kiadás trendelemzés</CardDescription>
            </div>
            <Select
              value={period}
              onValueChange={handlePeriodChange}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Időszak kiválasztása" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Napi</SelectItem>
                <SelectItem value="weekly">Heti</SelectItem>
                <SelectItem value="monthly">Havi</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="pl-2">
          {isLoading ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <Tabs defaultValue="area" className="space-y-4">
              <TabsList>
                <TabsTrigger value="area">Területi Nézet</TabsTrigger>
                <TabsTrigger value="bar">Oszlop Nézet</TabsTrigger>
              </TabsList>
              <TabsContent value="area" className="space-y-4">
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 30,
                      left: 0,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="income" name="Bevétel" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="expense" name="Kiadás" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="bar" className="space-y-4">
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 30,
                      left: 0,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="income" name="Bevétel" fill="#10b981" />
                    <Bar dataKey="expense" name="Kiadás" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      {/* Transaction Analysis Section */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tranzakció típusok</CardTitle>
            <CardDescription>Tranzakciók kategóriák szerinti eloszlása</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-60 w-full" />
            ) : (
              <div className="space-y-4">
                {Object.entries(transactionCounts).map(([type, count]) => (
                  <div key={type} className="flex items-center">
                    <div className="w-1/3 text-sm">{type === 'income' ? 'Bevétel' : 
                                                   type === 'expense' ? 'Kiadás' : 
                                                   type === 'withdrawal' ? 'Kivét' : 
                                                   type === 'pending' ? 'Függőben' : 'Befizetés'}</div>
                    <div className="w-2/3 flex-1">
                      <div className="flex h-2 items-center">
                        <div
                          className={`h-2 rounded ${type === 'income' || type === 'deposit' ? 
                            'bg-green-500' : type === 'pending' ? 
                            'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${(count / transactions.length) * 100}%` }}
                        />
                        <span className="ml-2 text-xs font-medium">{count}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pénzügyi előrejelzés</CardTitle>
            <CardDescription>Várható bevétel és kiadás a következő 30 napra</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-60 w-full" />
            ) : (
              <div className="space-y-8">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm">Várható bevétel</div>
                    <div className="text-right text-sm font-medium">{Math.round(summary.income * 1.05).toLocaleString()} Ft</div>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
                    <div className="h-2 rounded-full bg-green-500" style={{ width: '65%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm">Várható kiadás</div>
                    <div className="text-right text-sm font-medium">{Math.round(summary.expense * 0.9).toLocaleString()} Ft</div>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
                    <div className="h-2 rounded-full bg-red-500" style={{ width: '40%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm">Várható egyenleg</div>
                    <div className="text-right text-sm font-medium">
                      {Math.round((summary.income * 1.05) - (summary.expense * 0.9)).toLocaleString()} Ft
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
                    <div className="h-2 rounded-full bg-blue-500" style={{ width: '75%' }} />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
