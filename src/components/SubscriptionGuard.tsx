import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PricingTable } from '@/components/subscription';
import { Lock, Crown, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SubscriptionGuardProps {
  children: React.ReactNode;
  requiredTier?: 'basic' | 'premium' | 'enterprise';
  feature?: string;
  showUpgrade?: boolean;
}

export const SubscriptionGuard: React.FC<SubscriptionGuardProps> = ({
  children,
  requiredTier = 'basic',
  feature = 'Ez a funkció',
  showUpgrade = true
}) => {
  const { user, subscribed, subscription_tier, subscriptionLoading } = useAuth();

  // Loading state
  if (subscriptionLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <Lock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <CardTitle>Bejelentkezés szükséges</CardTitle>
          <CardDescription>
            {feature} eléréséhez először jelentkezz be.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Link to="/auth">
            <Button className="w-full">
              Bejelentkezés
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  // Check subscription tier hierarchy
  const tierLevels = {
    basic: 1,
    premium: 2,
    enterprise: 3
  };

  const userTierLevel = subscription_tier ? tierLevels[subscription_tier.toLowerCase() as keyof typeof tierLevels] || 0 : 0;
  const requiredTierLevel = tierLevels[requiredTier];

  // User has sufficient subscription
  if (subscribed && userTierLevel >= requiredTierLevel) {
    return <>{children}</>;
  }

  // Subscription required
  return (
    <div className="space-y-6">
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader className="text-center">
          <Crown className="h-16 w-16 mx-auto mb-4 text-primary" />
          <CardTitle className="text-2xl">Premium funkció</CardTitle>
          <CardDescription className="text-lg">
            {feature} csak {requiredTier === 'basic' ? 'Basic' : requiredTier === 'premium' ? 'Premium' : 'Enterprise'} 
            {' '}vagy magasabb szintű előfizetéssel érhető el.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          {!subscribed ? (
            <div className="space-y-2">
              <p className="text-muted-foreground">
                Válaszd ki a számodra megfelelő csomagot és használd ki platform összes előnyét.
              </p>
              <div className="flex gap-2 justify-center">
                <Link to="/pricing">
                  <Button size="lg">
                    <Zap className="h-4 w-4 mr-2" />
                    Csomagok megtekintése
                  </Button>
                </Link>
                <Link to="/subscription">
                  <Button variant="outline" size="lg">
                    Előfizetés kezelése
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-muted-foreground">
                Jelenlegi csomagod: <span className="font-semibold capitalize">{subscription_tier || 'Alapértelmezett'}</span>
              </p>
              <p className="text-muted-foreground">
                A funkció használatához {requiredTier === 'premium' ? 'Premium' : 'Enterprise'} csomagra van szükség.
              </p>
              <Link to="/subscription">
                <Button size="lg">
                  <Crown className="h-4 w-4 mr-2" />
                  Csomag frissítése
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {showUpgrade && !subscribed && (
        <div>
          <h3 className="text-xl font-semibold text-center mb-6">
            Válaszd ki a megfelelő csomagot
          </h3>
          <PricingTable />
        </div>
      )}
    </div>
  );
};

export default SubscriptionGuard;