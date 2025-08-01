import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { createClient } from '@supabase/supabase-js';
import { Loader2, Shield, Star, Crown } from 'lucide-react';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

interface LicensePlan {
  level: 'basic' | 'pro' | 'enterprise';
  name: string;
  basePrice: number;
  features: string[];
  icon: React.ReactNode;
  popular?: boolean;
}

const plans: LicensePlan[] = [
  {
    level: 'basic',
    name: 'Basic Shield',
    basePrice: 2990,
    icon: <Shield className="h-6 w-6" />,
    features: [
      'Kvantumbiztos titkosítás',
      'Alapvető licenc kezelés',
      'Email támogatás',
      '12 hónap érvényesség'
    ]
  },
  {
    level: 'pro',
    name: 'Pro Shield',
    basePrice: 5980,
    icon: <Star className="h-6 w-6" />,
    popular: true,
    features: [
      'Minden Basic funkció',
      'Haladó kvantum algoritmusok',
      'Prioritás támogatás',
      'API hozzáférés',
      'Többszintű validáció'
    ]
  },
  {
    level: 'enterprise',
    name: 'Enterprise Shield',
    basePrice: 11960,
    icon: <Crown className="h-6 w-6" />,
    features: [
      'Minden Pro funkció',
      'Dedikált kvantum csatorna',
      '24/7 támogatás',
      'Egyedi integráció',
      'SLA garancia',
      'Többszörös backup'
    ]
  }
];

const durationOptions = [
  { value: 6, label: '6 hónap', discount: 0 },
  { value: 12, label: '12 hónap', discount: 10 },
  { value: 24, label: '24 hónap', discount: 20 },
  { value: 36, label: '36 hónap', discount: 25 }
];

export const LicensePurchase: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'pro' | 'enterprise'>('basic');
  const [selectedDuration, setSelectedDuration] = useState(12);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const calculatePrice = (basePrice: number, duration: number) => {
    const durationOption = durationOptions.find(opt => opt.value === duration);
    const discount = durationOption?.discount || 0;
    const totalPrice = basePrice * duration;
    const discountAmount = (totalPrice * discount) / 100;
    return totalPrice - discountAmount;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('hu-HU', {
      style: 'currency',
      currency: 'HUF',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handlePurchase = async () => {
    setIsLoading(true);
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast({
          title: "Bejelentkezés szükséges",
          description: "A licenc vásárlásához be kell jelentkezned.",
          variant: "destructive",
        });
        return;
      }

      console.log('🚀 Licenc vásárlás indítása:', { 
        selectedPlan, 
        selectedDuration 
      });

      const { data, error } = await supabase.functions.invoke('create-license-payment', {
        body: {
          licenseLevel: selectedPlan,
          durationMonths: selectedDuration,
        },
      });

      if (error) {
        console.error('❌ Hiba a payment létrehozásában:', error);
        throw error;
      }

      if (data?.url) {
        console.log('✅ Redirect Stripe Checkout-ra:', data.url);
        // Open Stripe checkout in a new tab
        window.open(data.url, '_blank');
        
        toast({
          title: "Átirányítás a fizetéshez",
          description: "Új ablakban megnyitottuk a Stripe fizetési oldalt.",
        });
      } else {
        throw new Error('Nincs fizetési URL a válaszban');
      }

    } catch (error) {
      console.error('❌ Licenc vásárlási hiba:', error);
      toast({
        title: "Hiba a vásárlás során",
        description: error instanceof Error ? error.message : "Ismeretlen hiba történt",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const selectedPlanData = plans.find(p => p.level === selectedPlan);
  const finalPrice = selectedPlanData ? calculatePrice(selectedPlanData.basePrice, selectedDuration) : 0;
  const originalPrice = selectedPlanData ? selectedPlanData.basePrice * selectedDuration : 0;
  const savings = originalPrice - finalPrice;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">QBank Shield Licenc Vásárlás</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Válaszd ki a neked megfelelő kvantumbiztos licenc csomagot és időtartamot.
        </p>
      </div>

      {/* Plan Selection */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {plans.map((plan) => (
          <Card 
            key={plan.level}
            className={`cursor-pointer transition-all hover:scale-105 ${
              selectedPlan === plan.level 
                ? 'ring-2 ring-primary shadow-lg' 
                : 'hover:shadow-md'
            } ${plan.popular ? 'border-primary' : ''}`}
            onClick={() => setSelectedPlan(plan.level)}
          >
            <CardHeader className="text-center">
              {plan.popular && (
                <Badge className="self-center mb-2">Népszerű</Badge>
              )}
              <div className="flex justify-center mb-2 text-primary">
                {plan.icon}
              </div>
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <CardDescription className="text-2xl font-bold text-primary">
                {formatPrice(plan.basePrice)}<span className="text-sm font-normal">/hó</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-sm">
                    <Shield className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Duration Selection */}
      <Card className="max-w-md mx-auto mb-8">
        <CardHeader>
          <CardTitle className="text-center">Időtartam kiválasztása</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedDuration.toString()} onValueChange={(value) => setSelectedDuration(parseInt(value))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {durationOptions.map((option) => (
                <SelectItem key={option.value} value={option.value.toString()}>
                  {option.label}
                  {option.discount > 0 && (
                    <span className="text-green-600 ml-2">(-{option.discount}%)</span>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Price Summary */}
      <Card className="max-w-md mx-auto mb-8">
        <CardHeader>
          <CardTitle className="text-center">Fizetendő összeg</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          {savings > 0 && (
            <>
              <p className="text-sm text-muted-foreground line-through">
                Eredeti ár: {formatPrice(originalPrice)}
              </p>
              <p className="text-sm text-green-600 font-medium">
                Megtakarítás: {formatPrice(savings)}
              </p>
            </>
          )}
          <p className="text-3xl font-bold text-primary mt-2">
            {formatPrice(finalPrice)}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {selectedDuration} hónapra • {selectedPlanData?.name}
          </p>
        </CardContent>
      </Card>

      {/* Purchase Button */}
      <div className="text-center">
        <Button 
          size="lg" 
          onClick={handlePurchase}
          disabled={isLoading}
          className="min-w-[200px]"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Fizetés indítása...
            </>
          ) : (
            <>
              <Shield className="mr-2 h-4 w-4" />
              Licenc vásárlása
            </>
          )}
        </Button>
        
        <p className="text-xs text-muted-foreground mt-4 max-w-md mx-auto">
          A fizetés biztonságosan történik a Stripe rendszerén keresztül. 
          A vásárlás után azonnal aktiválódik a licenced.
        </p>
      </div>
    </div>
  );
};