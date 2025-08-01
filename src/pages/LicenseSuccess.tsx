import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { createClient } from '@supabase/supabase-js';
import { CheckCircle, Copy, Shield, Calendar, User, Key } from 'lucide-react';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

interface LicenseData {
  id: string;
  token: string;
  level: string;
  expiresAt: string;
}

export const LicenseSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [license, setLicense] = useState<LicenseData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        setError('Hiányzó session ID');
        setIsLoading(false);
        return;
      }

      try {
        console.log('🔍 Payment verification kezdése:', sessionId);

        const { data, error } = await supabase.functions.invoke('verify-license-payment', {
          body: { sessionId },
        });

        if (error) {
          console.error('❌ Verification hiba:', error);
          throw error;
        }

        if (data?.success && data?.license) {
          console.log('✅ License sikeresen létrehozva:', data.license);
          setLicense(data.license);
          
          toast({
            title: "Licenc sikeresen aktiválva!",
            description: "A kvantumbiztos licenced mostantól aktív.",
          });
        } else {
          throw new Error(data?.error || 'Payment verification failed');
        }

      } catch (error) {
        console.error('❌ Payment verification error:', error);
        setError(error instanceof Error ? error.message : 'Ismeretlen hiba történt');
        
        toast({
          title: "Hiba a licenc aktiválásában",
          description: "Kérjük vegye fel a kapcsolatot a támogatással.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId, toast]);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Vágólapra másolva",
        description: "A licenc token sikeresen vágólapra másolva.",
      });
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('hu-HU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const truncateToken = (token: string) => {
    if (token.length <= 16) return token;
    return `${token.substring(0, 8)}...${token.substring(token.length - 8)}`;
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold">Licenc aktiválása...</h2>
        <p className="text-muted-foreground">Kérjük várjon, amíg feldolgozzuk a fizetését.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-red-500 mb-4">
          <Shield className="h-16 w-16 mx-auto mb-4" />
        </div>
        <h2 className="text-2xl font-bold text-red-600 mb-4">Hiba történt</h2>
        <p className="text-muted-foreground mb-6">{error}</p>
        <Button asChild>
          <Link to="/license-purchase">Vissza a vásárláshoz</Link>
        </Button>
      </div>
    );
  }

  if (!license) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Licenc nem található</h2>
        <p className="text-muted-foreground mb-6">
          Nem sikerült betölteni a licenc adatokat.
        </p>
        <Button asChild>
          <Link to="/license-purchase">Vissza a vásárláshoz</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-green-600 mb-2">
            Sikeres vásárlás!
          </h1>
          <p className="text-muted-foreground">
            A QBank Shield licenced sikeresen aktiválva lett.
          </p>
        </div>

        {/* License Details Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Licenc részletek
            </CardTitle>
            <CardDescription>
              Az alábbi adatok segítségével használhatja a kvantumbiztos szolgáltatásokat.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* License Level */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Licenc szint:</span>
              <Badge variant="secondary" className="text-sm">
                {license.level.toUpperCase()}
              </Badge>
            </div>

            {/* Expiration Date */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Lejárat:
              </span>
              <span className="text-sm">{formatDate(license.expiresAt)}</span>
            </div>

            {/* License ID */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-2">
                <User className="h-4 w-4" />
                Licenc ID:
              </span>
              <code className="text-xs bg-muted px-2 py-1 rounded">
                {license.id}
              </code>
            </div>

            {/* License Token */}
            <div className="space-y-2">
              <span className="text-sm font-medium flex items-center gap-2">
                <Key className="h-4 w-4" />
                Licenc Token:
              </span>
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                <code className="flex-1 text-sm font-mono break-all">
                  {license.token}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(license.token)}
                  className="flex-shrink-0"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Másolja ki és tárolja biztonságos helyen ezt a tokent. 
                Ez szükséges a kvantumbiztos szolgáltatások eléréséhez.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Important Notice */}
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-amber-800 mb-2">Fontos tudnivalók:</h3>
            <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
              <li>Tartsa biztonságban a licenc tokent</li>
              <li>A token segítségével férhet hozzá a kvantumbiztos funkciókhoz</li>
              <li>A licenc automatikusan aktiválódott a fizetés után</li>
              <li>A lejárat előtt értesítést küldünk a megújításról</li>
            </ul>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg">
            <Link to="/">Vissza a főoldalra</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/admin">Licenc kezelés</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};