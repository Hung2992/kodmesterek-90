
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";

interface FinancialChartProps {
  isLoading: boolean;
  chartData: any[];
  period: 'daily' | 'weekly' | 'monthly';
  onPeriodChange: (value: string) => void;
}

export function FinancialChart({ isLoading, chartData, period, onPeriodChange }: FinancialChartProps) {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Pénzügyi elemzés</CardTitle>
            <CardDescription>Bevétel és kiadás trendelemzés</CardDescription>
          </div>
          <Select
            value={period}
            onValueChange={onPeriodChange}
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
  );
}
