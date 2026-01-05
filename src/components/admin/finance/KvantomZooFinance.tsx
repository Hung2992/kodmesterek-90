import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  CreditCard, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Plus, 
  Zap,
  Shield,
  Activity,
  FileText,
  Mail,
  ArrowRightLeft,
  Plug,
  Handshake,
  BarChart3,
  RotateCcw
} from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { hu } from "date-fns/locale";
import { KvantomZooChart } from "./components/KvantomZooChart";
import { 
  PaymentProcessing, 
  SecurityCompliance, 
  IntegrationsPanel, 
  PartnerNetwork, 
  AnalyticsDashboard, 
  InvoicingChargeback 
} from "./kvantom-zoo";

interface Transaction {
  id: string;
  amount: number;
  currency: string;
  status: string;
  tier: string | null;
  created_at: string;
  stripe_payment_intent_id: string | null;
}

export function KvantomZooFinance() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEmailSending, setIsEmailSending] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    currency: "HUF",
    type: "income",
    description: ""
  });

  // Trigger email report
  const triggerEmailReport = async () => {
    setIsEmailSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('kvantom-zoo-monthly-report', {
        body: { sendEmail: true }
      });
      
      if (error) throw error;
      
      toast({ 
        title: "✉️ Email riport elküldve!", 
        description: "A havi pénzügyi riport sikeresen generálva és elküldve." 
      });
    } catch (error: any) {
      toast({ 
        title: "Hiba", 
        description: error.message || "Nem sikerült elküldeni az email riportot.", 
        variant: "destructive" 
      });
    } finally {
      setIsEmailSending(false);
    }
  };

  // Fetch transactions
  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["kvantom-zoo-transactions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      
      if (error) throw error;
      return data as Transaction[];
    }
  });

  // Add transaction mutation
  const addTransaction = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error } = await supabase.from("payments").insert({
        amount: parseFloat(data.amount) * (data.type === "expense" ? -1 : 1),
        currency: data.currency,
        status: "completed",
        tier: data.description || "kvantom-zoo",
        stripe_payment_intent_id: `kz_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kvantom-zoo-transactions"] });
      toast({ title: "✅ Tranzakció rögzítve!", description: "Kvantom-Zoo rendszerben mentve." });
      setIsDialogOpen(false);
      setFormData({ amount: "", currency: "HUF", type: "income", description: "" });
    },
    onError: () => {
      toast({ title: "Hiba", description: "Nem sikerült menteni.", variant: "destructive" });
    }
  });

  // Calculate stats
  const totalIncome = transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const balance = totalIncome - totalExpense;
  const thisMonthTransactions = transactions.filter(t => {
    const txDate = new Date(t.created_at);
    const now = new Date();
    return txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear();
  });
  const thisMonthIncome = thisMonthTransactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const thisMonthExpense = thisMonthTransactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);

  // Add test data on first load if no transactions exist
  const addTestData = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("payments").insert({
        amount: 500000,
        currency: "HUF",
        status: "completed",
        tier: "Teszt bevétel - Kvantom-Zoo",
        stripe_payment_intent_id: `kz_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kvantom-zoo-transactions"] });
      toast({ title: "✅ Teszt adat hozzáadva!", description: "500.000 Ft bevétel rögzítve." });
    }
  });

  // Generate PDF Report
  const generatePdfReport = () => {
    const now = new Date();
    const monthName = format(now, "MMMM yyyy", { locale: hu });
    
    const reportContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Kvantom-Zoo Finance - Havi Riport</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; background: #0a0a0a; color: #fff; }
    .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #a855f7; padding-bottom: 20px; }
    .header h1 { color: #a855f7; font-size: 28px; margin: 0; }
    .header p { color: #888; margin-top: 8px; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 40px; }
    .stat-card { background: #1a1a1a; border: 1px solid #333; border-radius: 12px; padding: 20px; text-align: center; }
    .stat-card.income { border-color: #22c55e; }
    .stat-card.expense { border-color: #ef4444; }
    .stat-card.balance { border-color: #a855f7; }
    .stat-value { font-size: 24px; font-weight: bold; margin: 10px 0; }
    .stat-value.green { color: #22c55e; }
    .stat-value.red { color: #ef4444; }
    .stat-value.purple { color: #a855f7; }
    .stat-label { color: #888; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; background: #1a1a1a; border-radius: 12px; overflow: hidden; }
    th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid #333; }
    th { background: #252525; color: #a855f7; font-weight: 600; }
    tr:last-child td { border-bottom: none; }
    .amount-positive { color: #22c55e; }
    .amount-negative { color: #ef4444; }
    .footer { text-align: center; margin-top: 40px; color: #666; font-size: 12px; }
    .logo { font-size: 20px; margin-bottom: 5px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">⚡ Kvantom-Zoo Finance</div>
    <h1>Havi Pénzügyi Riport</h1>
    <p>${monthName} • Generálva: ${format(now, "yyyy.MM.dd HH:mm", { locale: hu })}</p>
  </div>
  
  <div class="stats">
    <div class="stat-card income">
      <div class="stat-label">Havi bevétel</div>
      <div class="stat-value green">+${thisMonthIncome.toLocaleString("hu-HU")} Ft</div>
    </div>
    <div class="stat-card expense">
      <div class="stat-label">Havi kiadás</div>
      <div class="stat-value red">-${thisMonthExpense.toLocaleString("hu-HU")} Ft</div>
    </div>
    <div class="stat-card balance">
      <div class="stat-label">Egyenleg</div>
      <div class="stat-value purple">${balance.toLocaleString("hu-HU")} Ft</div>
    </div>
  </div>

  <h3 style="color: #a855f7; margin-bottom: 16px;">📋 Havi tranzakciók (${thisMonthTransactions.length} db)</h3>
  <table>
    <thead>
      <tr>
        <th>Dátum</th>
        <th>Leírás</th>
        <th>Összeg</th>
        <th>Státusz</th>
      </tr>
    </thead>
    <tbody>
      ${thisMonthTransactions.map(tx => `
        <tr>
          <td>${format(new Date(tx.created_at), "yyyy.MM.dd HH:mm", { locale: hu })}</td>
          <td>${tx.tier || "Tranzakció"}</td>
          <td class="${tx.amount >= 0 ? 'amount-positive' : 'amount-negative'}">
            ${tx.amount >= 0 ? "+" : ""}${tx.amount.toLocaleString("hu-HU")} ${tx.currency}
          </td>
          <td>${tx.status}</td>
        </tr>
      `).join("")}
    </tbody>
  </table>

  <div class="footer">
    <p>Kvantom-Zoo Finance v1.0 • Belső pénzügyi rendszer</p>
    <p>Ez a riport automatikusan generálódott. Bizalmas információkat tartalmaz.</p>
  </div>
</body>
</html>
    `;

    // Create blob and download
    const blob = new Blob([reportContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kvantom-zoo-riport-${format(now, "yyyy-MM")}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({ 
      title: "📄 Riport letöltve!", 
      description: `Havi pénzügyi riport - ${monthName}` 
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount) return;
    addTransaction.mutate(formData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Kvantom-Zoo Finance
            </h2>
            <p className="text-muted-foreground text-sm">Enterprise pénzügyi platform</p>
          </div>
        </div>
        
        <div className="flex gap-2 flex-wrap">
          {transactions.length === 0 && (
            <Button 
              variant="outline" 
              onClick={() => addTestData.mutate()}
              disabled={addTestData.isPending}
              className="border-green-500/30 text-green-400 hover:bg-green-500/10"
            >
              <Plus className="h-4 w-4 mr-2" />
              +500.000 Ft teszt
            </Button>
          )}
          
          <Button 
            variant="outline" 
            onClick={generatePdfReport}
            className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
          >
            <FileText className="h-4 w-4 mr-2" />
            PDF Riport
          </Button>

          <Button 
            variant="outline" 
            onClick={triggerEmailReport}
            disabled={isEmailSending}
            className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
          >
            <Mail className="h-4 w-4 mr-2" />
            {isEmailSending ? "Küldés..." : "Email Riport"}
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                <Plus className="h-4 w-4 mr-2" />
                Új tranzakció
              </Button>
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-purple-500" />
                Új tranzakció rögzítése
              </DialogTitle>
              <DialogDescription>
                Kvantom-Zoo belső pénzügyi rendszer
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Összeg</Label>
                  <Input
                    type="number"
                    placeholder="100000"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Pénznem</Label>
                  <Select value={formData.currency} onValueChange={(v) => setFormData({ ...formData, currency: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HUF">HUF</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Típus</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">💰 Bevétel</SelectItem>
                    <SelectItem value="expense">💸 Kiadás</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Leírás</Label>
                <Input
                  placeholder="pl. Előfizetés, Szolgáltatás..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <Button type="submit" className="w-full bg-gradient-to-r from-purple-500 to-pink-500" disabled={addTransaction.isPending}>
                {addTransaction.isPending ? "Mentés..." : "Tranzakció rögzítése"}
              </Button>
            </form>
          </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Tabs - Enterprise Modules */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7 h-auto p-1">
          <TabsTrigger value="overview" className="flex flex-col gap-1 py-3">
            <Zap className="h-4 w-4" />
            <span className="text-xs">Áttekintés</span>
          </TabsTrigger>
          <TabsTrigger value="payments" className="flex flex-col gap-1 py-3">
            <ArrowRightLeft className="h-4 w-4" />
            <span className="text-xs">Fizetések</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex flex-col gap-1 py-3">
            <Shield className="h-4 w-4" />
            <span className="text-xs">Compliance</span>
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex flex-col gap-1 py-3">
            <Plug className="h-4 w-4" />
            <span className="text-xs">Integrációk</span>
          </TabsTrigger>
          <TabsTrigger value="partners" className="flex flex-col gap-1 py-3">
            <Handshake className="h-4 w-4" />
            <span className="text-xs">Partnerek</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex flex-col gap-1 py-3">
            <BarChart3 className="h-4 w-4" />
            <span className="text-xs">Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="invoicing" className="flex flex-col gap-1 py-3">
            <RotateCcw className="h-4 w-4" />
            <span className="text-xs">Számlázás</span>
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-transparent">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Egyenleg
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-purple-400">
                  {balance.toLocaleString("hu-HU")} Ft
                </p>
              </CardContent>
            </Card>

            <Card className="border-green-500/20 bg-gradient-to-br from-green-500/10 to-transparent">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  Összes bevétel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-400">
                  +{totalIncome.toLocaleString("hu-HU")} Ft
                </p>
              </CardContent>
            </Card>

            <Card className="border-red-500/20 bg-gradient-to-br from-red-500/10 to-transparent">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-red-500" />
                  Összes kiadás
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-red-400">
                  -{totalExpense.toLocaleString("hu-HU")} Ft
                </p>
              </CardContent>
            </Card>

            <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/10 to-transparent">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-blue-500" />
                  Havi tranzakciók
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-blue-400">
                  {thisMonthTransactions.length} db
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Chart */}
          <KvantomZooChart transactions={transactions} />

          {/* System Status */}
          <Card className="border-purple-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="h-5 w-5 text-purple-500" />
                Rendszer állapot
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                ● Aktív
              </Badge>
              <span className="text-muted-foreground text-sm">
                Kvantom-Zoo Finance v2.0 • Enterprise Platform • PCI-DSS Compliant
              </span>
            </CardContent>
          </Card>

          {/* Transactions Table */}
          <Card className="border-purple-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-purple-500" />
                Tranzakciók
              </CardTitle>
              <CardDescription>Legutóbbi pénzmozgások</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Betöltés...</div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Még nincs tranzakció. Kattints az "Új tranzakció" gombra!
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Dátum</TableHead>
                      <TableHead>Leírás</TableHead>
                      <TableHead>Összeg</TableHead>
                      <TableHead>Státusz</TableHead>
                      <TableHead>ID</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.slice(0, 20).map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(tx.created_at), "yyyy.MM.dd HH:mm", { locale: hu })}
                        </TableCell>
                        <TableCell>{tx.tier || "Tranzakció"}</TableCell>
                        <TableCell className={tx.amount >= 0 ? "text-green-400" : "text-red-400"}>
                          {tx.amount >= 0 ? "+" : ""}{tx.amount.toLocaleString("hu-HU")} {tx.currency}
                        </TableCell>
                        <TableCell>
                          <Badge variant={tx.status === "completed" ? "default" : "secondary"} className="bg-green-500/20 text-green-400">
                            {tx.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground font-mono">
                          {tx.stripe_payment_intent_id?.slice(0, 15)}...
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Processing Tab */}
        <TabsContent value="payments">
          <PaymentProcessing />
        </TabsContent>

        {/* Security & Compliance Tab */}
        <TabsContent value="security">
          <SecurityCompliance />
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations">
          <IntegrationsPanel />
        </TabsContent>

        {/* Partner Network Tab */}
        <TabsContent value="partners">
          <PartnerNetwork />
        </TabsContent>

        {/* Analytics Dashboard Tab */}
        <TabsContent value="analytics">
          <AnalyticsDashboard transactions={transactions} />
        </TabsContent>

        {/* Invoicing & Chargeback Tab */}
        <TabsContent value="invoicing">
          <InvoicingChargeback />
        </TabsContent>
      </Tabs>
    </div>
  );
}
