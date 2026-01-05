import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  RotateCcw, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  Download,
  Send
} from "lucide-react";
import { format } from "date-fns";
import { hu } from "date-fns/locale";

interface Invoice {
  id: string;
  number: string;
  customerName: string;
  amount: number;
  currency: string;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  dueDate: Date;
  createdAt: Date;
}

interface Refund {
  id: string;
  originalPaymentId: string;
  amount: number;
  currency: string;
  reason: string;
  status: "pending" | "approved" | "processed" | "rejected";
  requestedAt: Date;
}

interface Chargeback {
  id: string;
  paymentId: string;
  amount: number;
  currency: string;
  reason: string;
  status: "open" | "under_review" | "won" | "lost";
  deadline: Date;
  createdAt: Date;
}

const mockInvoices: Invoice[] = [
  { id: "inv_001", number: "KZ-2024-0001", customerName: "Tech Solutions Kft.", amount: 450000, currency: "HUF", status: "paid", dueDate: new Date("2024-10-01"), createdAt: new Date("2024-09-15") },
  { id: "inv_002", number: "KZ-2024-0002", customerName: "Digital Agency Zrt.", amount: 320000, currency: "HUF", status: "sent", dueDate: new Date("2024-10-20"), createdAt: new Date("2024-10-05") },
  { id: "inv_003", number: "KZ-2024-0003", customerName: "Startup Hub", amount: 180000, currency: "HUF", status: "overdue", dueDate: new Date("2024-10-10"), createdAt: new Date("2024-09-25") },
];

const mockRefunds: Refund[] = [
  { id: "ref_001", originalPaymentId: "pay_123", amount: 50000, currency: "HUF", reason: "Szolgáltatás lemondás", status: "processed", requestedAt: new Date("2024-10-10") },
  { id: "ref_002", originalPaymentId: "pay_456", amount: 25000, currency: "HUF", reason: "Dupla terhelés", status: "pending", requestedAt: new Date("2024-10-14") },
];

const mockChargebacks: Chargeback[] = [
  { id: "cb_001", paymentId: "pay_789", amount: 85000, currency: "HUF", reason: "Unauthorized transaction", status: "under_review", deadline: new Date("2024-10-25"), createdAt: new Date("2024-10-12") },
  { id: "cb_002", paymentId: "pay_012", amount: 42000, currency: "HUF", reason: "Product not received", status: "won", deadline: new Date("2024-10-15"), createdAt: new Date("2024-10-01") },
];

export function InvoicingChargeback() {
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  const getInvoiceStatusBadge = (status: Invoice["status"]) => {
    switch (status) {
      case "paid": return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle2 className="h-3 w-3 mr-1" />Fizetve</Badge>;
      case "sent": return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><Send className="h-3 w-3 mr-1" />Elküldve</Badge>;
      case "draft": return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30"><FileText className="h-3 w-3 mr-1" />Piszkozat</Badge>;
      case "overdue": return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><AlertTriangle className="h-3 w-3 mr-1" />Lejárt</Badge>;
      case "cancelled": return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30"><XCircle className="h-3 w-3 mr-1" />Törölve</Badge>;
    }
  };

  const getRefundStatusBadge = (status: Refund["status"]) => {
    switch (status) {
      case "processed": return <Badge className="bg-green-500/20 text-green-400">Feldolgozva</Badge>;
      case "approved": return <Badge className="bg-blue-500/20 text-blue-400">Jóváhagyva</Badge>;
      case "pending": return <Badge className="bg-yellow-500/20 text-yellow-400">Függőben</Badge>;
      case "rejected": return <Badge className="bg-red-500/20 text-red-400">Elutasítva</Badge>;
    }
  };

  const getChargebackStatusBadge = (status: Chargeback["status"]) => {
    switch (status) {
      case "won": return <Badge className="bg-green-500/20 text-green-400">Nyertes</Badge>;
      case "under_review": return <Badge className="bg-yellow-500/20 text-yellow-400">Vizsgálat alatt</Badge>;
      case "open": return <Badge className="bg-blue-500/20 text-blue-400">Nyitott</Badge>;
      case "lost": return <Badge className="bg-red-500/20 text-red-400">Vesztes</Badge>;
    }
  };

  const totalInvoiced = mockInvoices.reduce((s, i) => s + i.amount, 0);
  const paidAmount = mockInvoices.filter(i => i.status === "paid").reduce((s, i) => s + i.amount, 0);
  const pendingRefunds = mockRefunds.filter(r => r.status === "pending").reduce((s, r) => s + r.amount, 0);
  const openChargebacks = mockChargebacks.filter(c => c.status === "open" || c.status === "under_review").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500">
            <FileText className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Számlázás & Visszatérítés</h3>
            <p className="text-muted-foreground text-sm">Számlák, refundok, chargeback kezelés</p>
          </div>
        </div>
        <Dialog open={isInvoiceOpen} onOpenChange={setIsInvoiceOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-rose-500 to-pink-500">
              <Plus className="h-4 w-4 mr-2" />
              Új számla
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Új számla létrehozása</DialogTitle>
              <DialogDescription>Számla adatok megadása</DialogDescription>
            </DialogHeader>
            <form className="space-y-4">
              <div className="space-y-2">
                <Label>Ügyfél neve</Label>
                <Input placeholder="Cég neve" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Összeg</Label>
                  <Input type="number" placeholder="100000" />
                </div>
                <div className="space-y-2">
                  <Label>Fizetési határidő</Label>
                  <Input type="date" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Tétel leírása</Label>
                <Input placeholder="Szolgáltatás megnevezése" />
              </div>
              <Button type="button" className="w-full bg-gradient-to-r from-rose-500 to-pink-500">
                Számla létrehozása
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-blue-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Összes számla</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-400">{totalInvoiced.toLocaleString("hu-HU")} Ft</p>
          </CardContent>
        </Card>

        <Card className="border-green-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Befizetett</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-400">{paidAmount.toLocaleString("hu-HU")} Ft</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Függő refund</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-yellow-400">{pendingRefunds.toLocaleString("hu-HU")} Ft</p>
          </CardContent>
        </Card>

        <Card className="border-red-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Nyitott chargeback</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-400">{openChargebacks}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="invoices" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="invoices" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Számlák
          </TabsTrigger>
          <TabsTrigger value="refunds" className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            Visszatérítések
          </TabsTrigger>
          <TabsTrigger value="chargebacks" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Chargebacks
          </TabsTrigger>
        </TabsList>

        <TabsContent value="invoices">
          <Card className="border-purple-500/20">
            <CardHeader>
              <CardTitle className="text-lg">Számlák</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Szám</TableHead>
                    <TableHead>Ügyfél</TableHead>
                    <TableHead>Összeg</TableHead>
                    <TableHead>Határidő</TableHead>
                    <TableHead>Státusz</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockInvoices.map(invoice => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-mono text-sm">{invoice.number}</TableCell>
                      <TableCell>{invoice.customerName}</TableCell>
                      <TableCell className="font-medium">{invoice.amount.toLocaleString("hu-HU")} {invoice.currency}</TableCell>
                      <TableCell>{format(invoice.dueDate, "yyyy.MM.dd", { locale: hu })}</TableCell>
                      <TableCell>{getInvoiceStatusBadge(invoice.status)}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="refunds">
          <Card className="border-purple-500/20">
            <CardHeader>
              <CardTitle className="text-lg">Visszatérítések</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Eredeti fizetés</TableHead>
                    <TableHead>Összeg</TableHead>
                    <TableHead>Ok</TableHead>
                    <TableHead>Státusz</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockRefunds.map(refund => (
                    <TableRow key={refund.id}>
                      <TableCell className="font-mono text-sm">{refund.id}</TableCell>
                      <TableCell className="font-mono text-sm">{refund.originalPaymentId}</TableCell>
                      <TableCell className="font-medium text-red-400">-{refund.amount.toLocaleString("hu-HU")} {refund.currency}</TableCell>
                      <TableCell>{refund.reason}</TableCell>
                      <TableCell>{getRefundStatusBadge(refund.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chargebacks">
          <Card className="border-purple-500/20">
            <CardHeader>
              <CardTitle className="text-lg">Chargebacks</CardTitle>
              <CardDescription>Vitatott tranzakciók kezelése</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Fizetés</TableHead>
                    <TableHead>Összeg</TableHead>
                    <TableHead>Ok</TableHead>
                    <TableHead>Határidő</TableHead>
                    <TableHead>Státusz</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockChargebacks.map(cb => (
                    <TableRow key={cb.id}>
                      <TableCell className="font-mono text-sm">{cb.id}</TableCell>
                      <TableCell className="font-mono text-sm">{cb.paymentId}</TableCell>
                      <TableCell className="font-medium text-red-400">-{cb.amount.toLocaleString("hu-HU")} {cb.currency}</TableCell>
                      <TableCell>{cb.reason}</TableCell>
                      <TableCell>{format(cb.deadline, "yyyy.MM.dd", { locale: hu })}</TableCell>
                      <TableCell>{getChargebackStatusBadge(cb.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
