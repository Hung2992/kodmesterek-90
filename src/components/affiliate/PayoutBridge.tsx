import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import {
  ArrowRight,
  ArrowLeftRight,
  Wallet,
  Building2,
  CreditCard,
  Coins,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Download,
  RefreshCw,
  ExternalLink,
  Shield,
  TrendingUp,
  Lock,
} from 'lucide-react';
import { useReputationScore } from '@/hooks/useReputationScore';

interface PayoutMethod {
  id: string;
  type: 'crypto' | 'bank' | 'stripe';
  label: string;
  icon: React.ReactNode;
  available: boolean;
  fee: number;
  minAmount: number;
  processingTime: string;
}

const payoutMethods: PayoutMethod[] = [
  {
    id: 'crypto-eth',
    type: 'crypto',
    label: 'Ethereum (ETH)',
    icon: <Coins className="h-5 w-5" />,
    available: true,
    fee: 0.5,
    minAmount: 50,
    processingTime: '~15 perc',
  },
  {
    id: 'crypto-usdc',
    type: 'crypto',
    label: 'USDC (Polygon)',
    icon: <Coins className="h-5 w-5" />,
    available: true,
    fee: 0.1,
    minAmount: 20,
    processingTime: '~2 perc',
  },
  {
    id: 'bank-sepa',
    type: 'bank',
    label: 'SEPA átutalás',
    icon: <Building2 className="h-5 w-5" />,
    available: true,
    fee: 2,
    minAmount: 100,
    processingTime: '1-3 munkanap',
  },
  {
    id: 'stripe-payout',
    type: 'stripe',
    label: 'Stripe Payout',
    icon: <CreditCard className="h-5 w-5" />,
    available: true,
    fee: 1.5,
    minAmount: 50,
    processingTime: '2-5 munkanap',
  },
];

// Mock data
const mockBalance = {
  qcxAvailable: 2450,
  qcxLocked: 1000,
  fiatEquivalent: 2450, // USD
  exchangeRate: 1.0,
};

const mockPayoutHistory = [
  { id: 1, method: 'crypto-usdc', amount: 500, qcxAmount: 500, status: 'completed', date: '2024-01-15', txHash: '0x1234...5678' },
  { id: 2, method: 'bank-sepa', amount: 1000, qcxAmount: 1000, status: 'processing', date: '2024-01-10', invoiceId: 'INV-2024-0042' },
  { id: 3, method: 'crypto-eth', amount: 250, qcxAmount: 250, status: 'completed', date: '2024-01-05', txHash: '0xabcd...efgh' },
];

const mockUsedLimits = {
  daily: 150,
  weekly: 750,
  monthly: 1750,
};

const PayoutBridge = () => {
  const [selectedMethod, setSelectedMethod] = useState<string>('crypto-usdc');
  const [amount, setAmount] = useState<string>('');
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [isConverting, setIsConverting] = useState(false);
  
  // Get reputation and payout limits
  const { reputation, checkPayoutEligibility } = useReputationScore('current-user');

  const selectedPayoutMethod = payoutMethods.find(m => m.id === selectedMethod);
  const numericAmount = parseFloat(amount) || 0;
  const fee = selectedPayoutMethod ? numericAmount * (selectedPayoutMethod.fee / 100) : 0;
  const netAmount = numericAmount - fee;
  
  // Check eligibility with tier-based limits
  const eligibility = checkPayoutEligibility(numericAmount, 'single');
  const dailyEligibility = checkPayoutEligibility(numericAmount, 'daily');

  const handleConvert = async () => {
    if (!eligibility.eligible) return;
    
    setIsConverting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsConverting(false);
    // Reset form or show success
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500/90 hover:bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Teljesítve</Badge>;
      case 'processing':
        return <Badge className="bg-blue-500/90 hover:bg-blue-500"><Clock className="h-3 w-3 mr-1" />Folyamatban</Badge>;
      case 'failed':
        return <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" />Sikertelen</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Calculate limit usage percentages
  const dailyUsagePercent = reputation ? (mockUsedLimits.daily / reputation.payoutLimits.dailyLimit) * 100 : 0;
  const weeklyUsagePercent = reputation ? (mockUsedLimits.weekly / reputation.payoutLimits.weeklyLimit) * 100 : 0;
  const monthlyUsagePercent = reputation ? (mockUsedLimits.monthly / reputation.payoutLimits.monthlyLimit) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Payout Bridge</h1>
          <p className="text-muted-foreground">QCX → Fiat/Crypto konverzió és kifizetés</p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-2">
          1 QCX = ${mockBalance.exchangeRate.toFixed(4)} USD
        </Badge>
      </div>

      {/* Tier-Based Limits Card */}
      {reputation && (
        <Card className="border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Kifizetési Limitek — {reputation.tier} Tier
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Egyszeri limit</span>
                  <span className="font-medium">${reputation.payoutLimits.singleTxLimit}</span>
                </div>
                <Progress value={numericAmount > 0 ? Math.min((numericAmount / reputation.payoutLimits.singleTxLimit) * 100, 100) : 0} className="h-2" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Napi ({mockUsedLimits.daily}/${reputation.payoutLimits.dailyLimit})</span>
                  <span className="font-medium">{dailyUsagePercent.toFixed(0)}%</span>
                </div>
                <Progress value={dailyUsagePercent} className="h-2" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Heti ({mockUsedLimits.weekly}/${reputation.payoutLimits.weeklyLimit})</span>
                  <span className="font-medium">{weeklyUsagePercent.toFixed(0)}%</span>
                </div>
                <Progress value={weeklyUsagePercent} className="h-2" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Havi ({mockUsedLimits.monthly}/${reputation.payoutLimits.monthlyLimit})</span>
                  <span className="font-medium">{monthlyUsagePercent.toFixed(0)}%</span>
                </div>
                <Progress value={monthlyUsagePercent} className="h-2" />
              </div>
            </div>
            {!eligibility.eligible && numericAmount > 0 && (
              <Alert variant="destructive" className="mt-4">
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  Ez az összeg meghaladja a {reputation.tier} tier limitjét (${eligibility.limit}). 
                  Upgrade-elj magasabb tier-re a nagyobb limitekért.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Balance Overview */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/20">
                <Wallet className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Elérhető QCX</p>
                <p className="text-2xl font-bold">{mockBalance.qcxAvailable.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">≈ ${mockBalance.fiatEquivalent.toLocaleString()} USD</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-muted">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Zárolt QCX</p>
                <p className="text-2xl font-bold">{mockBalance.qcxLocked.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Staking / Vesting</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/20">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Összesen kifizetett</p>
                <p className="text-2xl font-bold">$4,250</p>
                <p className="text-xs text-muted-foreground">Összes konverzió</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversion Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5" />
            QCX Konverzió
          </CardTitle>
          <CardDescription>
            Válts QCX tokeneket fiat vagy crypto valutára
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="convert" className="space-y-6">
            <TabsList className="grid grid-cols-2 w-full max-w-md">
              <TabsTrigger value="convert">Konverzió</TabsTrigger>
              <TabsTrigger value="invoice">NAV Számla</TabsTrigger>
            </TabsList>

            <TabsContent value="convert" className="space-y-6">
              {/* Amount Input */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Összeg (QCX)</Label>
                    <div className="relative">
                      <Input
                        type="number"
                        placeholder="0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="text-2xl h-14 pr-20"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={() => setAmount(mockBalance.qcxAvailable.toString())}
                      >
                        MAX
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Elérhető: {mockBalance.qcxAvailable.toLocaleString()} QCX
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Kifizetési mód</Label>
                    <Select value={selectedMethod} onValueChange={setSelectedMethod}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {payoutMethods.map((method) => (
                          <SelectItem key={method.id} value={method.id} disabled={!method.available}>
                            <div className="flex items-center gap-2">
                              {method.icon}
                              <span>{method.label}</span>
                              <span className="text-muted-foreground text-xs">({method.fee}% fee)</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedPayoutMethod?.type === 'crypto' && (
                    <div className="space-y-2">
                      <Label>Wallet cím</Label>
                      <Input
                        placeholder="0x..."
                        value={walletAddress}
                        onChange={(e) => setWalletAddress(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {/* Summary */}
                <div className="space-y-4">
                  <div className="p-6 rounded-lg bg-muted/50 space-y-4">
                    <h4 className="font-semibold">Összegzés</h4>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Összeg</span>
                        <span>{numericAmount.toLocaleString()} QCX</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Árfolyam</span>
                        <span>1 QCX = ${mockBalance.exchangeRate}</span>
                      </div>
                      <div className="flex justify-between text-yellow-500">
                        <span>Díj ({selectedPayoutMethod?.fee}%)</span>
                        <span>-{fee.toFixed(2)} USD</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-bold text-lg">
                        <span>Kifizetés</span>
                        <span className="text-green-500">${netAmount.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Feldolgozási idő: {selectedPayoutMethod?.processingTime}</span>
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg"
                    disabled={numericAmount < (selectedPayoutMethod?.minAmount || 0) || isConverting}
                    onClick={handleConvert}
                  >
                    {isConverting ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Feldolgozás...
                      </>
                    ) : (
                      <>
                        <ArrowRight className="h-4 w-4 mr-2" />
                        Konverzió indítása
                      </>
                    )}
                  </Button>

                  {numericAmount > 0 && numericAmount < (selectedPayoutMethod?.minAmount || 0) && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        Minimum összeg: {selectedPayoutMethod?.minAmount} QCX
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="invoice" className="space-y-6">
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  NAV-kompatibilis számla generálás QCX konverzióhoz. A számla automatikusan tartalmazza 
                  az adózási információkat és a tranzakció részleteit.
                </AlertDescription>
              </Alert>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Cégnév / Név</Label>
                    <Input placeholder="Kvantom Kft." />
                  </div>
                  <div className="space-y-2">
                    <Label>Adószám</Label>
                    <Input placeholder="12345678-1-42" />
                  </div>
                  <div className="space-y-2">
                    <Label>Cím</Label>
                    <Input placeholder="1234 Budapest, Példa utca 1." />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Kifizetendő összeg (QCX)</Label>
                    <Input type="number" placeholder="1000" />
                  </div>
                  <div className="space-y-2">
                    <Label>Bankszámlaszám (IBAN)</Label>
                    <Input placeholder="HU42..." />
                  </div>
                  <Button className="w-full mt-6">
                    <FileText className="h-4 w-4 mr-2" />
                    Számla generálás
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Kifizetési előzmények
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockPayoutHistory.map((payout) => {
              const method = payoutMethods.find(m => m.id === payout.method);
              return (
                <div key={payout.id} className="flex items-center justify-between py-4 border-b last:border-0">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-muted">
                      {method?.icon}
                    </div>
                    <div>
                      <p className="font-medium">{method?.label}</p>
                      <p className="text-sm text-muted-foreground">{payout.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold">${payout.amount}</p>
                      <p className="text-xs text-muted-foreground">{payout.qcxAmount} QCX</p>
                    </div>
                    {getStatusBadge(payout.status)}
                    {payout.txHash && (
                      <Button variant="ghost" size="icon">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    )}
                    {payout.invoiceId && (
                      <Button variant="ghost" size="icon">
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PayoutBridge;
