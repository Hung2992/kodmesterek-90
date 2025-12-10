import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Loader2, Shield, Star, Zap } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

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

const plans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Ingyenes',
    description: 'Kezdőknek ideális',
    price: 0,
    currency: 'HUF',
    interval: 'hónap',
    features: [
      '3 blueprint maximum',
      'Alapvető géptípusok',
      'Közösségi támogatás',
      'Export PDF formátumban'
    ],
    icon: <Shield className="h-6 w-6" />,
  },
  {
    id: 'basic',
    name: 'Basic',
    description: 'Haladó felhasználóknak',
    price: 2990,
    currency: 'HUF',
    interval: 'hónap',
    features: [
      '25 blueprint maximum',
      'Összes géptípus',
      'Email támogatás',
      'Előzetes hozzáférés új funkciókhoz',
      'Export többféle formátumban'
    ],
    icon: <Zap className="h-6 w-6" />,
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Professzionális használatra',
    price: 7990,
    currency: 'HUF',
    interval: 'hónap',
    recommended: true,
    features: [
      'Korlátlan blueprint',
      'Összes géptípus + béta funkciók',
      'Prioritásos támogatás',
      'API hozzáférés',
      'Csapat kollaboráció',
      'Haladó analytics'
    ],
    icon: <Crown className="h-6 w-6" />,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Vállalatoknak',
    price: 19990,
    currency: 'HUF',
    interval: 'hónap',
    features: [
      'Minden Premium funkció',
      'Dedikált ügyfélkezelő',
      'Egyedi integráció',
      'On-premise telepítés',
      'SLA garancia',
      'Egyedi számlázás'
    ],
    icon: <Star className="h-6 w-6" />,
  }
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
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
      {plans.map((plan) => {
        const isCurrent = getCurrentPlan(plan);
        const isLoading = loadingPlan === plan.id;
        
        return (
          <Card 
            key={plan.id} 
            className={`relative ${
              plan.recommended 
                ? 'border-primary shadow-lg scale-105' 
                : isCurrent 
                ? 'border-green-500 bg-green-50 dark:bg-green-950' 
                : ''
            }`}
          >
            {plan.recommended && (
              <Badge 
                className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground"
              >
                Ajánlott
              </Badge>
            )}
            
            {isCurrent && (
              <Badge 
                className="absolute -top-2 right-4 bg-green-500 text-white"
              >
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

            <CardContent>
              <ul className="space-y-2">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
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
  );
};
