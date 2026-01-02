
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, FileText, Bell } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend, CartesianGrid, LineChart, Line } from 'recharts';

// 2026 Q1 adatok
const revenueData = [
  { name: 'Jan 2026', bevétel: 12500, kiadás: 5400 },
  { name: 'Feb 2026', bevétel: 14200, kiadás: 6100 },
  { name: 'Mar 2026', bevétel: 18900, kiadás: 7800 },
  { name: 'Apr 2026', bevétel: 16800, kiadás: 6900 },
  { name: 'May 2026', bevétel: 21500, kiadás: 8200 },
  { name: 'Jun 2026', bevétel: 24800, kiadás: 9100 },
];

const contractData = [
  { name: 'Jan 2026', aktív: 142, lejáró: 18 },
  { name: 'Feb 2026', aktív: 156, lejáró: 12 },
  { name: 'Mar 2026', aktív: 168, lejáró: 8 },
  { name: 'Apr 2026', aktív: 175, lejáró: 15 },
  { name: 'May 2026', aktív: 189, lejáró: 11 },
  { name: 'Jun 2026', aktív: 204, lejáró: 9 },
];

// Chart config for the charts
const chartConfig = {
  revenue: {
    bevétel: { label: "Bevétel", theme: { light: "#3b82f6", dark: "#60a5fa" } },
    kiadás: { label: "Kiadás", theme: { light: "#ef4444", dark: "#f87171" } }
  },
  contract: {
    aktív: { label: "Aktív szerződések", theme: { light: "#22c55e", dark: "#4ade80" } },
    lejáró: { label: "Lejáró szerződések", theme: { light: "#f97316", dark: "#fb923c" } }
  }
};

export function AdminOverview() {
  return (
    <div className="space-y-6">
      {/* Statisztikai kártyák */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Felhasználók</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,847</div>
            <p className="text-xs text-muted-foreground">+28% az előző hónaphoz képest (2026 Jan)</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bevétel</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">108,700,000 Ft</div>
            <p className="text-xs text-muted-foreground">+42% YoY növekedés (2026 Q1)</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Szerződések</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">204</div>
            <p className="text-xs text-muted-foreground">9 lejáró szerződés 2026 februárban</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Értesítések</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">34</div>
            <p className="text-xs text-muted-foreground">8 sürgős teendő</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Grafikonok */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pénzügyi áttekintés</CardTitle>
            <CardDescription>Havi bevételek és kiadások</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ChartContainer config={chartConfig.revenue}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar dataKey="bevétel" fill="var(--color-bevétel)" />
                <Bar dataKey="kiadás" fill="var(--color-kiadás)" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Szerződések elemzése</CardTitle>
            <CardDescription>Aktív és lejáró szerződések száma</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ChartContainer config={chartConfig.contract}>
              <LineChart data={contractData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Line type="monotone" dataKey="aktív" stroke="var(--color-aktív)" />
                <Line type="monotone" dataKey="lejáró" stroke="var(--color-lejáró)" />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
