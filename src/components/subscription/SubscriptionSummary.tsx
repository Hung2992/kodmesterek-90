import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionStatus } from '@/hooks/useSubscriptionStatus';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Calendar, Crown, CreditCard, AlertCircle, CheckCircle2, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export const SubscriptionSummary: React.FC = () => {
  const { user } = useAuth();
  const { subscribed, subscription_tier, subscription_end, loading, error, refreshSubscription } = useSubscriptionStatus();
  const [customerPortalLoading, setCustomerPortalLoading] = React.useState(false);

  const handleCustomerPortal = async () => {
    if (!user) return;
    
    setCustomerPortalLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');
      
      if (error) {
        console.error('Customer portal error:', error);
        toast({
          title: "Hiba történt",
          description: "Nem sikerült megnyitni az előfizetés kezelő felületet.",
          variant: "destructive",
        });
        return;
      }
      
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Customer portal error:', error);
      toast({
        title: "Váratlan hiba",
        description: "Kérjük próbáld újra később.",
        variant: "destructive",
      });
    } finally {
      setCustomerPortalLoading(false);
    }
  };

  const formatSubscriptionEnd = (endDate: string | null) => {
    if (!endDate) return null;
    const date = new Date(endDate);
    return date.toLocaleDateString('hu-HU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getDaysUntilExpiry = (endDate: string | null) => {
    if (!endDate) return null;
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusVariant = () => {
    if (!subscribed) return 'secondary';
    const daysLeft = subscription_end ? getDaysUntilExpiry(subscription_end) : null;
    if (daysLeft && daysLeft <= 7) return 'destructive';
    if (daysLeft && daysLeft <= 30) return 'outline';
    return 'default';
  };

  const getStatusIcon = () => {
    if (!subscribed) return <CreditCard className="h-4 w-4" />;
    const daysLeft = subscription_end ? getDaysUntilExpiry(subscription_end) : null;
    if (daysLeft && daysLeft <= 0) return <AlertCircle className="h-4 w-4 text-destructive" />;
    if (daysLeft && daysLeft <= 7) return <AlertCircle className="h-4 w-4 text-destructive" />;
    if (daysLeft && daysLeft <= 30) return <AlertCircle className="h-4 w-4 text-orange-500" />;
    return <CheckCircle2 className="h-4 w-4 text-primary" />;
  };

  const getStatusText = () => {
    if (!subscribed) return 'Ingyenes';
    const daysLeft = subscription_end ? getDaysUntilExpiry(subscription_end) : null;
    if (daysLeft && daysLeft <= 0) return 'Lejárt';
    if (daysLeft && daysLeft <= 7) return `${daysLeft} nap van hátra`;
    return 'Aktív';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="ml-2 text-muted-foreground">Előfizetési adatok betöltése...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <div className="flex-1">
              <p className="text-sm font-medium">Hiba az előfizetési adatok betöltésekor</p>
              <p className="text-xs text-muted-foreground">{error}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={refreshSubscription}
            >
              Újrapróbálás
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-primary" />
              Előfizetés
            </CardTitle>
            <CardDescription>
              Aktuális csomag és előfizetési adatok
            </CardDescription>
          </div>
          <Badge variant={getStatusVariant()} className="flex items-center gap-1">
            {getStatusIcon()}
            {getStatusText()}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Current Plan */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-muted-foreground">Jelenlegi csomag</Label>
            <div className="flex items-center gap-2">
              <div className="text-lg font-semibold capitalize">
                {subscribed ? (subscription_tier || 'Premium') : 'Ingyenes'}
              </div>
              {subscribed && (
                <Badge variant="secondary" className="text-xs">
                  Fizetős
                </Badge>
              )}
            </div>
          </div>

          {/* Subscription End */}
          {subscribed && subscription_end && (
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">
                Megújítás dátuma
              </Label>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {formatSubscriptionEnd(subscription_end)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
          {subscribed ? (
            <>
              <Button
                onClick={handleCustomerPortal}
                disabled={customerPortalLoading}
                className="flex-1"
              >
                <Settings className="h-4 w-4 mr-2" />
                {customerPortalLoading ? 'Betöltés...' : 'Előfizetés kezelése'}
              </Button>
              <Link to="/pricing" className="flex-1">
                <Button variant="outline" className="w-full">
                  <Crown className="h-4 w-4 mr-2" />
                  Csomag váltása
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link to="/pricing" className="flex-1">
                <Button className="w-full">
                  <Crown className="h-4 w-4 mr-2" />
                  Prémium verzió
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={refreshSubscription}
                disabled={loading}
              >
                Frissítés
              </Button>
            </>
          )}
        </div>

        {/* Additional Info */}
        {!subscribed && (
          <div className="p-3 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground">
              💡 <strong>Tipp:</strong> A prémium csomaggal korlátlan blueprint-eket hozhatsz létre, 
              és hozzáférsz a legújabb AI funkciókhoz.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};