import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Check, Coins, Loader2, ShieldCheck } from 'lucide-react';
import { useWeb3 } from '@/contexts/Web3Context';
import { SUBSCRIPTION_PRICES, SubscriptionTier, BillingPeriod, QCX_TOKEN } from '@/lib/web3/config';
import { cn } from '@/lib/utils';

interface Web3PricingCardProps {
  tier: SubscriptionTier;
  isPopular?: boolean;
  onPaymentSuccess?: (txHash: string) => void;
}

const Web3PricingCard: React.FC<Web3PricingCardProps> = ({ 
  tier, 
  isPopular = false,
  onPaymentSuccess 
}) => {
  const { isConnected, connect, payWithQCX, qcxBalance, needsApproval } = useWeb3();
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('monthly');
  const [isProcessing, setIsProcessing] = useState(false);

  const plan = SUBSCRIPTION_PRICES[tier];
  const price = plan[billingPeriod];
  const yearlyDiscount = Math.round((1 - (plan.yearly / (plan.monthly * 12))) * 100);
  const requiresApproval = isConnected && needsApproval(tier, billingPeriod);

  const handlePayment = async () => {
    if (!isConnected) {
      await connect();
      return;
    }

    setIsProcessing(true);
    try {
      const txHash = await payWithQCX(tier, billingPeriod);
      if (txHash && onPaymentSuccess) {
        onPaymentSuccess(txHash);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const hasEnoughBalance = parseFloat(qcxBalance) >= price;

  return (
    <Card className={cn(
      "relative flex flex-col",
      isPopular && "border-primary shadow-lg scale-105"
    )}>
      {isPopular && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
          Legnépszerűbb
        </Badge>
      )}
      
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-xl">{plan.name}</CardTitle>
        <CardDescription>
          <Tabs value={billingPeriod} onValueChange={(v) => setBillingPeriod(v as BillingPeriod)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="monthly">Havi</TabsTrigger>
              <TabsTrigger value="yearly">
                Éves
                {yearlyDiscount > 0 && (
                  <Badge variant="secondary" className="ml-1 text-xs">
                    -{yearlyDiscount}%
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2">
            <Coins className="h-6 w-6 text-primary" />
            <span className="text-4xl font-bold">{price}</span>
            <span className="text-muted-foreground">{QCX_TOKEN.symbol}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {billingPeriod === 'monthly' ? '/hó' : '/év'}
          </p>
          
          {/* Approval required badge */}
          {requiresApproval && hasEnoughBalance && (
            <Badge variant="outline" className="mt-2 gap-1">
              <ShieldCheck className="h-3 w-3" />
              Jóváhagyás szükséges
            </Badge>
          )}
        </div>

        <ul className="space-y-3">
          {plan.features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="pt-4">
        <Button 
          className="w-full gap-2" 
          variant={isPopular ? "default" : "outline"}
          onClick={handlePayment}
          disabled={isProcessing || (isConnected && !hasEnoughBalance)}
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Feldolgozás...
            </>
          ) : !isConnected ? (
            <>
              <Coins className="h-4 w-4" />
              Wallet csatlakoztatása
            </>
          ) : !hasEnoughBalance ? (
            'Nincs elég QCX'
          ) : requiresApproval ? (
            <>
              <ShieldCheck className="h-4 w-4" />
              Jóváhagyás + Fizetés
            </>
          ) : (
            <>
              <Coins className="h-4 w-4" />
              Fizetés {price} {QCX_TOKEN.symbol}
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default Web3PricingCard;
