import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Loader2, Shield, Star, Zap, Users, Percent } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { RevenueSharePricingTable } from './RevenueSharePricingTable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: string;
  features: string[];
  recommended?: boolean;
  current?: boolean;
  icon: React.ReactNode;
}

// SaaS csomagok — reális árakkal
const fixedPlans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Ingyenes',
    description: 'Egyéni vállalkozóknak, kipróbáláshoz',
    price: 0,
    currency: 'HUF',
    interval: 'hónap',
    features: [
      '1 felhasználó',
      '3 projekt',
      'Alap CRM (50 kontakt)',
      'Alap pénzügyi áttekintés',
      'Közösségi támogatás',
      '500 MB tárhely',
    ],
    icon: <Shield className="h-6 w-6" />,
  },
  {
    id: 'starter',
    name: 'Starter',
    description: 'Kisvállalkozásoknak',
    price: 4990,
    currency: 'HUF',
    interval: 'hónap',
    features: [
      '5 felhasználó',
      '10 projekt',
      'Teljes CRM & Sales pipeline',
      'HR modul (munkaidő, szabadság)',
      'Készletkezelés (1 raktár)',
      'Számlázási alapok',
      'Email támogatás',
      '5 GB tárhely',
    ],
    icon: <Zap className="h-6 w-6" />,
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'Növekvő csapatoknak',
    price: 14990,
    currency: 'HUF',
    interval: 'hónap',
    recommended: true,
    features: [
      '25 felhasználó',
      'Korlátlan projekt',
      'Teljes CRM + marketing kampányok',
      'Teljes HR + bérnyilvántartás',
      'Készletkezelés (5 raktár)',
      'Kettős könyvelés modul',
      'Szerződéskezelés + e-aláírás',
      'Logisztika & szállítmánykövetés',
      'API hozzáférés',
      'Prioritásos támogatás',
      '25 GB tárhely',
    ],
    icon: <Crown className="h-6 w-6" />,
  },
  {
    id: 'business',
    name: 'Business',
    description: 'Nagyobb szervezeteknek',
    price: 29990,
    currency: 'HUF',
    interval: 'hónap',
    features: [
      'Korlátlan felhasználó',
      'Korlátlan projekt',
      'Minden Pro funkció +',
      'Affiliate & partner program',
      'Web3 / wallet integráció',
      'AI elemzések & riportok',
      'Egyedi szerepkörök',
      'Többszervezetes (multi-tenant)',
      'Dedikált ügyfélkezelő',
      'SLA garancia (99.9%)',
      '100 GB tárhely',
    ],
    icon: <Star className="h-6 w-6" />,
  },
];

interface PricingTableProps {
  className?: string;
}

export const PricingTable: React.FC<PricingTableProps> = ({ className = '' }) => {
  const { user, subscribed, subscription_tier, subscriptionLoading } = useAuth();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleSubscribe = async (plan: PricingPlan) => {
    if (plan.id === 'free') {
      toast({
        title: "Ingyenes csomag",
        description: "Ez a csomag már aktív.",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Bejelentkezés szükséges",
        description: "Az előfizetéshez először jelentkezz be.",
        variant: "destructive",
      });
      return;
    }

    setLoadingPlan(plan.id);

    try {
      const { data, error } = await supabase.functions.invoke('create-paypal-order', {
        body: {
          planId: plan.id,
          planName: plan.name,
          price: plan.price,
        },
      });

      if (error) throw error;

      if (data?.approvalUrl) {
        window.location.href = data.approvalUrl;
      } else {
        throw new Error('No approval URL received');
      }
    } catch (error: any) {
      console.error('PayPal order error:', error);
      toast({
        title: "Hiba történt",
        description: error.message || "Nem sikerült létrehozni a fizetési folyamatot.",
        variant: "destructive",
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('hu-HU', {
      style: 'currency',
      currency: 'HUF',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getCurrentPlan = (plan: PricingPlan) => {
    if (!subscribed && plan.id === 'free') return true;
    if (subscribed && subscription_tier?.toLowerCase() === plan.id) return true;
    return false;
  };

  const getButtonText = (plan: PricingPlan) => {
    const isCurrent = getCurrentPlan(plan);
    
    if (isCurrent) return 'Jelenlegi csomag';
    if (plan.id === 'free') return 'Ingyenes marad';
    return 'Előfizetés PayPallal';
  };

  const isButtonDisabled = (plan: PricingPlan) => {
    return getCurrentPlan(plan) || subscriptionLoading || loadingPlan !== null;
  };

  return (
    <div className={`space-y-8 ${className}`}>
      <Tabs defaultValue="subscription" className="w-full">
        <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
          <TabsTrigger value="subscription" className="gap-2">
            <Zap className="h-4 w-4" />
            Fix előfizetés
          </TabsTrigger>
          <TabsTrigger value="contract" className="gap-2">
            <Percent className="h-4 w-4" />
            Bevételmegosztás
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subscription" className="mt-8">
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold mb-2">Válassz csomagot</h3>
            <p className="text-muted-foreground">
              Minden csomag 14 napos ingyenes próbaidőszakot tartalmaz. Lemondható bármikor.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {fixedPlans.map((plan) => {
              const isCurrent = getCurrentPlan(plan);
              const isLoading = loadingPlan === plan.id;
              
              return (
                <Card 
                  key={plan.id} 
                  className={`relative flex flex-col ${
                    plan.recommended
                      ? 'border-primary shadow-lg ring-2 ring-primary/20'
                      : isCurrent 
                      ? 'border-primary bg-primary/5' 
                      : ''
                  }`}
                >
                  {plan.recommended && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
                      Ajánlott
                    </Badge>
                  )}
                  {isCurrent && (
                    <Badge className="absolute -top-2 right-4">
                      Aktív
                    </Badge>
                  )}

                  <CardHeader className="text-center">
                    <div className="flex justify-center mb-4 text-primary">
                      {plan.icon}
                    </div>
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                    <div className="mt-4">
                      <span className="text-3xl font-bold">
                        {plan.price === 0 ? 'Ingyenes' : formatPrice(plan.price)}
                      </span>
                      {plan.price > 0 && (
                        <span className="text-muted-foreground">/{plan.interval}</span>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1">
                    <ul className="space-y-2">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter>
                    <Button
                      className="w-full"
                      variant={isCurrent ? "outline" : plan.recommended ? "default" : "outline"}
                      onClick={() => handleSubscribe(plan)}
                      disabled={isButtonDisabled(plan)}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Feldolgozás...
                        </>
                      ) : (
                        getButtonText(plan)
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="contract" className="mt-8">
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold mb-2">Bevételmegosztás modell</h3>
            <p className="text-muted-foreground">
              Csak akkor fizetsz, ha van bevételed. 10% a havi bevételből, 5 hónap próbaidővel.
            </p>
          </div>
          <RevenueSharePricingTable />
        </TabsContent>
      </Tabs>
    </div>
  );
};
