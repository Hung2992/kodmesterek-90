import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { 
  CreditCard, 
  Calendar, 
  Crown, 
  Shield, 
  Star, 
  ExternalLink,
  RefreshCw,
  Settings
} from 'lucide-react';

export const CustomerPortal: React.FC = () => {
  const { 
    user, 
    subscribed, 
    subscription_tier, 
    subscription_end, 
    subscriptionLoading,
    refreshSubscription 
  } = useAuth();
  
  const [loading, setLoading] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);

  const handleManageSubscription = async () => {
    if (!user || !subscribed) {
      toast({
        title: "Nincs aktív előfizetés",
        description: "Előfizetés kezeléshez aktív előfizetés szükséges.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('customer-portal', {
        body: {}
      });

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
        // Stripe customer portal megnyitása új fülben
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
      setLoading(false);
    }
  };

  const handleRefreshSubscription = async () => {
    setRefreshing(true);
    try {
      await refreshSubscription();
      toast({
        title: "Előfizetés frissítve",
        description: "Az előfizetési adatok sikeresen frissültek.",
      });
    } catch (error) {
      toast({
        title: "Frissítési hiba",
        description: "Nem sikerült frissíteni az előfizetési adatokat.",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const getTierIcon = () => {
    switch (subscription_tier) {
      case 'Basic':
        return <Shield className="h-5 w-5 text-blue-500" />;
      case 'Premium':
        return <Crown className="h-5 w-5 text-purple-500" />;
      case 'Enterprise':
        return <Star className="h-5 w-5 text-yellow-500" />;
      default:
        return <Shield className="h-5 w-5 text-gray-500" />;
    }
  };

  const getTierColor = () => {
    switch (subscription_tier) {
      case 'Basic':
        return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
      case 'Premium':
        return 'bg-purple-500/20 text-purple-500 border-purple-500/30';
      case 'Enterprise':
        return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
      default:
        return 'bg-gray-500/20 text-gray-500 border-gray-500/30';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('hu-HU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isExpiringSoon = () => {
    if (!subscription_end) return false;
    const endDate = new Date(subscription_end);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7;
  };

  if (subscriptionLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span className="ml-2">Előfizetési adatok betöltése...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Jelenlegi előfizetés státusza */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Jelenlegi előfizetésed
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshSubscription}
              disabled={refreshing}
            >
              {refreshing ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Frissítés
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Csomag:</span>
            <div className="flex items-center gap-2">
              {subscribed ? (
                <>
                  {getTierIcon()}
                  <Badge variant="outline" className={getTierColor()}>
                    {subscription_tier || 'Előfizető'}
                  </Badge>
                </>
              ) : (
                <Badge variant="outline" className="bg-gray-500/20 text-gray-500 border-gray-500/30">
                  Ingyenes
                </Badge>
              )}
            </div>
          </div>

          {subscribed && subscription_end && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Következő fizetés:</span>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span className={isExpiringSoon() ? 'text-orange-500 font-medium' : ''}>
                  {formatDate(subscription_end)}
                </span>
                {isExpiringSoon() && (
                  <Badge variant="outline" className="bg-orange-500/20 text-orange-500 border-orange-500/30">
                    Hamarosan lejár
                  </Badge>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Státusz:</span>
            <Badge variant={subscribed ? "default" : "secondary"}>
              {subscribed ? "Aktív" : "Inaktív"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Kezelő gombok */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Előfizetés kezelése
          </CardTitle>
          <CardDescription>
            Itt kezelheted az előfizetésedet, módosíthatod a fizetési módot vagy lemondhatod az előfizetést.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {subscribed ? (
            <Button
              onClick={handleManageSubscription}
              disabled={loading}
              className="w-full"
            >
              {loading ? "Betöltés..." : "Előfizetés kezelése"}
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground mb-3">
                Jelenleg ingyenes csomagot használsz.
              </p>
              <p className="text-sm text-muted-foreground">
                Upgrade-elj premium csomagra a teljes funkcionalitásért!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};