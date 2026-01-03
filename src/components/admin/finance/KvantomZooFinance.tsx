import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
  Activity
} from "lucide-react";
import { format } from "date-fns";
import { hu } from "date-fns/locale";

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
  const [formData, setFormData] = useState({
    amount: "",
    currency: "HUF",
    type: "income",
    description: ""
  });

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
  const thisMonthTransactions = transactions.filter(t => 
    new Date(t.created_at).getMonth() === new Date().getMonth()
  );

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
            <p className="text-muted-foreground text-sm">Belső pénzügyi rendszer</p>
          </div>
        </div>
        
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
            Kvantom-Zoo Finance v1.0 • Belső rendszer • Biztonságos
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
    </div>
  );
}
