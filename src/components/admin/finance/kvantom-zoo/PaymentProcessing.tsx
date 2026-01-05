import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { 
  CreditCard, 
  Building2, 
  Wallet, 
  QrCode,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  XCircle
} from "lucide-react";

interface PaymentMethod {
  id: string;
  name: string;
  type: "card" | "bank" | "wallet" | "crypto";
  icon: React.ReactNode;
  enabled: boolean;
  processingFee: number;
}

const paymentMethods: PaymentMethod[] = [
  { id: "card", name: "Bankkártya", type: "card", icon: <CreditCard className="h-5 w-5" />, enabled: true, processingFee: 1.5 },
  { id: "bank", name: "Banki átutalás", type: "bank", icon: <Building2 className="h-5 w-5" />, enabled: true, processingFee: 0.5 },
  { id: "wallet", name: "Digitális tárca", type: "wallet", icon: <Wallet className="h-5 w-5" />, enabled: true, processingFee: 2.0 },
  { id: "qr", name: "QR fizetés", type: "wallet", icon: <QrCode className="h-5 w-5" />, enabled: false, processingFee: 1.0 },
];

interface CheckoutSession {
  id: string;
  amount: number;
  currency: string;
  status: "pending" | "processing" | "completed" | "failed";
  method: string;
  createdAt: Date;
}

export function PaymentProcessing() {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutData, setCheckoutData] = useState({
    amount: "",
    currency: "HUF",
    method: "card",
    customerEmail: ""
  });
  const [recentSessions] = useState<CheckoutSession[]>([
    { id: "cs_001", amount: 150000, currency: "HUF", status: "completed", method: "card", createdAt: new Date() },
    { id: "cs_002", amount: 85000, currency: "HUF", status: "processing", method: "bank", createdAt: new Date() },
    { id: "cs_003", amount: 25000, currency: "HUF", status: "pending", method: "wallet", createdAt: new Date() },
  ]);

  const getStatusBadge = (status: CheckoutSession["status"]) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle2 className="h-3 w-3 mr-1" />Sikeres</Badge>;
      case "processing":
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><Clock className="h-3 w-3 mr-1" />Feldolgozás</Badge>;
      case "pending":
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><Clock className="h-3 w-3 mr-1" />Függőben</Badge>;
      case "failed":
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="h-3 w-3 mr-1" />Sikertelen</Badge>;
    }
  };

  const todayVolume = 2850000;
  const dailyLimit = 10000000;
  const successRate = 97.8;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500">
            <ArrowRightLeft className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Fizetés feldolgozás</h3>
            <p className="text-muted-foreground text-sm">Checkout, kártya, banki átutalás</p>
          </div>
        </div>
        <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-cyan-500">
              <CreditCard className="h-4 w-4 mr-2" />
              Új Checkout
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Checkout session létrehozása</DialogTitle>
              <DialogDescription>Új fizetési munkamenet indítása</DialogDescription>
            </DialogHeader>
            <form className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Összeg</Label>
                  <Input
                    type="number"
                    placeholder="100000"
                    value={checkoutData.amount}
                    onChange={(e) => setCheckoutData({ ...checkoutData, amount: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Pénznem</Label>
                  <Select value={checkoutData.currency} onValueChange={(v) => setCheckoutData({ ...checkoutData, currency: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HUF">HUF</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Fizetési mód</Label>
                <Select value={checkoutData.method} onValueChange={(v) => setCheckoutData({ ...checkoutData, method: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {paymentMethods.filter(m => m.enabled).map(m => (
                      <SelectItem key={m.id} value={m.id}>
                        <span className="flex items-center gap-2">{m.icon} {m.name} ({m.processingFee}%)</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Ügyfél email</Label>
                <Input
                  type="email"
                  placeholder="ugyfel@example.com"
                  value={checkoutData.customerEmail}
                  onChange={(e) => setCheckoutData({ ...checkoutData, customerEmail: e.target.value })}
                />
              </div>
              <Button type="button" className="w-full bg-gradient-to-r from-blue-500 to-cyan-500">
                Checkout indítása
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-blue-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Napi forgalom</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-400">{todayVolume.toLocaleString("hu-HU")} Ft</p>
            <div className="mt-2">
              <Progress value={(todayVolume / dailyLimit) * 100} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">{((todayVolume / dailyLimit) * 100).toFixed(1)}% a napi limitből</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Sikerességi ráta</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-400">{successRate}%</p>
            <p className="text-xs text-muted-foreground mt-1">Utolsó 24 óra</p>
          </CardContent>
        </Card>

        <Card className="border-purple-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Aktív munkamenetek</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-purple-400">{recentSessions.filter(s => s.status === "processing" || s.status === "pending").length}</p>
            <p className="text-xs text-muted-foreground mt-1">Feldolgozás alatt</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Methods */}
      <Card className="border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-lg">Fizetési módok</CardTitle>
          <CardDescription>Elérhető fizetési lehetőségek és díjak</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {paymentMethods.map(method => (
              <div
                key={method.id}
                className={`p-4 rounded-xl border ${method.enabled ? 'border-green-500/30 bg-green-500/5' : 'border-muted bg-muted/5 opacity-50'}`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-lg ${method.enabled ? 'bg-green-500/20 text-green-400' : 'bg-muted text-muted-foreground'}`}>
                    {method.icon}
                  </div>
                  <div>
                    <p className="font-medium">{method.name}</p>
                    <p className="text-xs text-muted-foreground">{method.processingFee}% díj</p>
                  </div>
                </div>
                <Badge variant={method.enabled ? "default" : "secondary"} className={method.enabled ? "bg-green-500/20 text-green-400" : ""}>
                  {method.enabled ? "Aktív" : "Inaktív"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Sessions */}
      <Card className="border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-lg">Legutóbbi munkamenetek</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentSessions.map(session => (
              <div key={session.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-muted">
                <div className="flex items-center gap-3">
                  <code className="text-xs text-muted-foreground">{session.id}</code>
                  <span className="font-medium">{session.amount.toLocaleString("hu-HU")} {session.currency}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground capitalize">{session.method}</span>
                  {getStatusBadge(session.status)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
