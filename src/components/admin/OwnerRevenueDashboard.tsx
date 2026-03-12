import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts';
import { DollarSign, TrendingUp, Wallet, Send, Settings, History } from 'lucide-react';
import {
  useOwnerRevenueConfig,
  useOwnerRevenueMonthly,
  useOwnerPayouts,
  useUpdateOwnerConfig,
  useRequestOwnerPayout,
} from '@/hooks/useOwnerRevenue';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';

export const OwnerRevenueDashboard = () => {
  const { data: config, isLoading: configLoading } = useOwnerRevenueConfig();
  const { data: monthly, isLoading: monthlyLoading } = useOwnerRevenueMonthly();
  const { data: payouts, isLoading: payoutsLoading } = useOwnerPayouts();
  const updateConfig = useUpdateOwnerConfig();
  const requestPayout = useRequestOwnerPayout();

  const [paypalEmail, setPaypalEmail] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const totalRevenue = monthly?.reduce((s, m) => s + Number(m.total_revenue), 0) || 0;
  const totalOwnerShare = monthly?.reduce((s, m) => s + Number(m.owner_share), 0) || 0;
  const totalPaidOut = monthly?.reduce((s, m) => s + Number(m.paid_out), 0) || 0;
  const totalPending = totalOwnerShare - totalPaidOut;

  const sharePercentage = config?.owner_share_percentage || 60;

  const pieData = [
    { name: 'Neked (60%)', value: sharePercentage },
    { name: 'Platform (40%)', value: 100 - sharePercentage },
  ];

  const chartData = monthly?.map(m => ({
    month: format(new Date(m.month), 'MMM', { locale: hu }),
    'Össz bevétel': Number(m.total_revenue),
    'Te részed': Number(m.owner_share),
    'Kifizetve': Number(m.paid_out),
  })).reverse() || [];

  const handleSavePaypal = () => {
    if (!config?.id || !paypalEmail) return;
    updateConfig.mutate({ id: config.id, paypal_email: paypalEmail });
  };

  const handlePayout = (monthId: string, amount: number) => {
    if (!config?.paypal_email) {
      return;
    }
    requestPayout.mutate({ monthId, amount });
  };

  if (configLoading || monthlyLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Betöltés...</p>
      </div>
    );
  }

  if (!config) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground mb-4">Még nincs owner bevétel konfiguráció beállítva.</p>
          <p className="text-xs text-muted-foreground">Admin felhasználónak kell beállítania az owner_revenue_config táblát a Supabase-ben.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-foreground">💰 Bevétel & Kifizetések</h2>
        <p className="text-sm text-muted-foreground">Szoftver bevétel · {sharePercentage}% owner share · PayPal kifizetés</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview" className="gap-1.5 text-xs">
            <DollarSign className="h-3.5 w-3.5" /> Áttekintés
          </TabsTrigger>
          <TabsTrigger value="months" className="gap-1.5 text-xs">
            <TrendingUp className="h-3.5 w-3.5" /> Havi bontás
          </TabsTrigger>
          <TabsTrigger value="payouts" className="gap-1.5 text-xs">
            <History className="h-3.5 w-3.5" /> Kifizetések
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-1.5 text-xs">
            <Settings className="h-3.5 w-3.5" /> Beállítások
          </TabsTrigger>
        </TabsList>

        {/* OVERVIEW */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card>
              <CardContent className="p-4 text-center">
                <DollarSign className="h-5 w-5 text-primary mx-auto" />
                <div className="text-xl font-bold text-foreground mt-1">€{totalRevenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Összes bevétel</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Wallet className="h-5 w-5 text-primary mx-auto" />
                <div className="text-xl font-bold text-foreground mt-1">€{totalOwnerShare.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Te részed ({sharePercentage}%)</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Send className="h-5 w-5 text-primary mx-auto" />
                <div className="text-xl font-bold text-foreground mt-1">€{totalPaidOut.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Kifizetve</p>
              </CardContent>
            </Card>
            <Card className={totalPending > 0 ? 'border-primary/30' : ''}>
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-5 w-5 text-primary mx-auto" />
                <div className="text-xl font-bold text-foreground mt-1">€{totalPending.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Függőben</p>
              </CardContent>
            </Card>
          </div>

          {/* Revenue split pie */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Bevételmegoszlás</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                      <Cell fill="hsl(var(--primary))" />
                      <Cell fill="hsl(var(--muted-foreground))" opacity={0.4} />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Havi bevétel trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                    <Legend />
                    <Bar dataKey="Össz bevétel" fill="hsl(var(--muted-foreground))" opacity={0.3} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Te részed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* MONTHLY BREAKDOWN */}
        <TabsContent value="months" className="space-y-3">
          {monthly?.map(m => (
            <Card key={m.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="font-medium text-foreground">
                      {format(new Date(m.month), 'yyyy MMMM', { locale: hu })}
                    </h3>
                    <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                      <span>Össz: €{Number(m.total_revenue).toLocaleString()}</span>
                      <span>Előfizetés: €{Number(m.subscription_revenue).toLocaleString()}</span>
                      <span>Tranzakció: €{Number(m.transaction_revenue).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-primary">€{Number(m.owner_share).toLocaleString()}</div>
                    <p className="text-[10px] text-muted-foreground">{m.owner_share_percentage}% owner share</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex gap-2">
                    <Badge variant={m.status === 'paid' ? 'default' : m.status === 'open' ? 'secondary' : 'outline'} className="text-[10px]">
                      {m.status === 'paid' ? '✅ Kifizetve' : m.status === 'open' ? '🟡 Nyitott' : m.status}
                    </Badge>
                    {Number(m.paid_out) > 0 && (
                      <Badge variant="outline" className="text-[10px]">Kifizetve: €{Number(m.paid_out).toLocaleString()}</Badge>
                    )}
                  </div>
                  {Number(m.pending_payout) > 0 && config?.paypal_email && (
                    <Button
                      size="sm"
                      variant="default"
                      className="text-xs gap-1"
                      onClick={() => handlePayout(m.id, Number(m.pending_payout))}
                      disabled={requestPayout.isPending}
                    >
                      <Send className="h-3 w-3" />
                      €{Number(m.pending_payout).toLocaleString()} kifizetése
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {(!monthly || monthly.length === 0) && (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                Még nincs havi bevételi adat.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* PAYOUTS HISTORY */}
        <TabsContent value="payouts" className="space-y-3">
          {payouts?.map(p => (
            <Card key={p.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Send className="h-4 w-4 text-primary" />
                      <span className="font-medium text-foreground">€{Number(p.amount).toLocaleString()}</span>
                      <Badge variant={p.status === 'completed' ? 'default' : p.status === 'pending' ? 'secondary' : 'destructive'} className="text-[10px]">
                        {p.status === 'completed' ? '✅' : p.status === 'pending' ? '⏳' : '❌'} {p.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {p.paypal_email} · {format(new Date(p.requested_at), 'yyyy.MM.dd HH:mm')}
                    </p>
                    {p.paypal_batch_id && (
                      <p className="text-[10px] text-muted-foreground font-mono">PayPal: {p.paypal_batch_id}</p>
                    )}
                    {p.failed_reason && (
                      <p className="text-[10px] text-destructive mt-1">{p.failed_reason}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!payouts || payouts.length === 0) && (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                Még nem volt kifizetés.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* SETTINGS */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">PayPal kifizetés beállítások</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground">PayPal email cím</label>
                <div className="flex gap-2 mt-1">
                  <Input
                    type="email"
                    placeholder={config?.paypal_email || 'pelda@email.com'}
                    value={paypalEmail}
                    onChange={e => setPaypalEmail(e.target.value)}
                    className="text-sm"
                  />
                  <Button size="sm" onClick={handleSavePaypal} disabled={!paypalEmail || updateConfig.isPending}>
                    Mentés
                  </Button>
                </div>
                {config?.paypal_email && (
                  <p className="text-[10px] text-muted-foreground mt-1">Jelenlegi: {config.paypal_email}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-muted/30">
                <div>
                  <p className="text-xs text-muted-foreground">Owner share</p>
                  <p className="text-lg font-bold text-foreground">{config?.owner_share_percentage}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Platform share</p>
                  <p className="text-lg font-bold text-foreground">{config?.platform_share_percentage}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pénznem</p>
                  <p className="text-sm font-medium text-foreground">{config?.payout_currency}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Auto kifizetés</p>
                  <p className="text-sm font-medium text-foreground">{config?.auto_payout_enabled ? 'Bekapcsolva' : 'Kikapcsolva'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
