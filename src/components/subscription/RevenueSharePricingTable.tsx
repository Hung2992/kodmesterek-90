import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRevenueShare, RevenueShareTier } from '@/hooks/useRevenueShare';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Loader2, Users, Zap, Building2, FileSignature, Percent } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';

const CURRENT_TERMS_VERSION = '2026.02.01';

interface RevenueSharePricingTableProps {
  className?: string;
}

export const RevenueSharePricingTable: React.FC<RevenueSharePricingTableProps> = ({ className = '' }) => {
  const { user } = useAuth();
  const { tiers, contract, loading, createContract } = useRevenueShare();
  const [selectedTier, setSelectedTier] = useState<RevenueShareTier | null>(null);
  const [showTermsDialog, setShowTermsDialog] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [creating, setCreating] = useState(false);

  const getTierIcon = (tierId: string) => {
    switch (tierId) {
      case 'csapat':
        return <Users className="h-8 w-8" />;
      case 'pro':
        return <Crown className="h-8 w-8" />;
      case 'enterprise':
        return <Building2 className="h-8 w-8" />;
      default:
        return <Zap className="h-8 w-8" />;
    }
  };

  const formatPrice = (amount: number | null) => {
    if (amount === null) return 'Egyedi';
    return new Intl.NumberFormat('hu-HU', {
      style: 'currency',
      currency: 'HUF',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getFeatureLabels = (features: string[]) => {
    const labels: Record<string, string> = {
      team_collaboration: 'Csapat kollaboráció',
      advanced_reports: 'Haladó riportok',
      api_access: 'API hozzáférés',
      unlimited_users: 'Korlátlan felhasználók',
      priority_support: 'Prioritásos támogatás',
      custom_integrations: 'Egyedi integrációk',
      white_label: 'White-label megoldás',
      dedicated_support: 'Dedikált ügyfélkezelő',
      sla_guarantee: 'SLA garancia',
      on_premise: 'On-premise telepítés',
      custom_development: 'Egyedi fejlesztés',
    };
    return features.map(f => labels[f] || f);
  };

  const handleSelectTier = (tier: RevenueShareTier) => {
    if (!user) {
      toast({
        title: "Bejelentkezés szükséges",
        description: "A szerződéskötéshez először jelentkezz be.",
        variant: "destructive",
      });
      return;
    }

    if (contract && contract.status === 'active') {
      toast({
        title: "Már van aktív szerződésed",
        description: `Jelenlegi csomag: ${contract.tier_display_name}`,
      });
      return;
    }

    setSelectedTier(tier);
    setShowTermsDialog(true);
    setTermsAccepted(false);
  };

  const handleAcceptTerms = async () => {
    if (!selectedTier || !termsAccepted) return;

    setCreating(true);
    
    try {
      const newContract = await createContract(selectedTier.id, CURRENT_TERMS_VERSION);
      
      if (newContract) {
        toast({
          title: "Szerződés létrehozva!",
          description: `A ${selectedTier.display_name} csomag szerződése sikeresen létrejött. Szerződésszám: ${newContract.contract_number}`,
        });
        setShowTermsDialog(false);
      } else {
        throw new Error('Nem sikerült létrehozni a szerződést');
      }
    } catch (error: any) {
      toast({
        title: "Hiba történt",
        description: error.message || "Nem sikerült létrehozni a szerződést.",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const isCurrentTier = (tierId: string) => {
    return contract?.tier === tierId && contract?.status === 'active';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
        {tiers.map((tier) => {
          const isCurrent = isCurrentTier(tier.id);
          
          return (
            <Card 
              key={tier.id} 
              className={`relative flex flex-col ${
                tier.id === 'pro' 
                  ? 'border-primary shadow-lg ring-2 ring-primary/20' 
                  : isCurrent 
                  ? 'border-green-500 bg-green-50 dark:bg-green-950' 
                  : ''
              }`}
            >
              {tier.id === 'pro' && (
                <Badge 
                  className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground"
                >
                  Legnépszerűbb
                </Badge>
              )}
              
              {isCurrent && (
                <Badge 
                  className="absolute -top-3 right-4 bg-green-500 text-white"
                >
                  Aktív
                </Badge>
              )}

              <CardHeader className="text-center pb-2">
                <div className="flex justify-center mb-4 text-primary">
                  {getTierIcon(tier.id)}
                </div>
                <CardTitle className="text-2xl">{tier.display_name}</CardTitle>
                <CardDescription className="min-h-[40px]">{tier.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1 space-y-6">
                {/* Pricing Model */}
                <div className="text-center space-y-2 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-center gap-2">
                    <Percent className="h-5 w-5 text-primary" />
                    <span className="text-3xl font-bold">{tier.revenue_share_percentage}%</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    a havi bevételből
                  </p>
                  {tier.min_monthly_fee && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground">
                        Minimum: {formatPrice(tier.min_monthly_fee)}/hó
                      </p>
                    </div>
                  )}
                </div>

                {/* Features */}
                <ul className="space-y-2">
                  {tier.max_users && (
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">Max {tier.max_users} felhasználó</span>
                    </li>
                  )}
                  {!tier.max_users && tier.id !== 'enterprise' && (
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">Korlátlan felhasználó</span>
                    </li>
                  )}
                  {tier.max_storage_gb && (
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{tier.max_storage_gb} GB tárhely</span>
                    </li>
                  )}
                  {tier.api_access && (
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">API hozzáférés</span>
                    </li>
                  )}
                  {tier.priority_support && (
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">Prioritásos támogatás</span>
                    </li>
                  )}
                  {getFeatureLabels(tier.features).map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="pt-4">
                <Button
                  className="w-full"
                  variant={isCurrent ? "outline" : tier.id === 'pro' ? "default" : "outline"}
                  onClick={() => handleSelectTier(tier)}
                  disabled={isCurrent || loading}
                >
                  {isCurrent ? (
                    'Jelenlegi csomag'
                  ) : (
                    <>
                      <FileSignature className="h-4 w-4 mr-2" />
                      Szerződéskötés
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Terms & Conditions Dialog */}
      <Dialog open={showTermsDialog} onOpenChange={setShowTermsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSignature className="h-5 w-5" />
              Szerződéskötés - {selectedTier?.display_name}
            </DialogTitle>
            <DialogDescription>
              Kérjük, olvasd el és fogadd el az általános szerződési feltételeket.
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-[300px] border rounded-md p-4">
            <div className="space-y-4 text-sm">
              <h3 className="font-semibold text-lg">Általános Szerződési Feltételek</h3>
              <p className="text-muted-foreground">Verzió: {CURRENT_TERMS_VERSION}</p>
              
              <h4 className="font-semibold mt-4">1. Bevétel-alapú díjazás</h4>
              <p>
                A {selectedTier?.display_name} csomag szerződés alapú, bevételi részesedés modellben működik.
                A havi díj a teljes bevétel {selectedTier?.revenue_share_percentage}%-a.
                {selectedTier?.min_monthly_fee && (
                  <> A minimum havi díj {formatPrice(selectedTier.min_monthly_fee)} (próbaidő után érvényes).</>
                )}
              </p>

              <h4 className="font-semibold mt-4 text-primary">🎁 2. Próbaidőszak</h4>
              <p className="bg-primary/5 p-3 rounded-md border border-primary/30">
                Az első <strong>próbaidőszak</strong> alatt nincs minimum díj kötelezettség:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>0 Ft bevétel = 0 Ft díj</strong> (próbaidő alatt)</li>
                <li>Ha van bevétel, csak a {selectedTier?.revenue_share_percentage ?? 10}% vonódik le</li>
                <li>Próbaidő után: minimum díj érvénybe lép (ha van beállítva)</li>
                <li>A próbaidő hossza a szerződésben kerül meghatározásra</li>
              </ul>

              <h4 className="font-semibold mt-4">3. Bevétel jelentése</h4>
              <p>
                A bevételt három módon lehet meghatározni:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Platform tranzakciók automatikus összesítése</li>
                <li>Stripe Connect integráción keresztül</li>
                <li>Manuális bevallás havonta</li>
              </ul>

              <h4 className="font-semibold mt-4">4. Fizetési feltételek</h4>
              <p>
                A díj a következő hónap 10. napjáig esedékes. Fizetés történhet:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Automatikus Stripe levonással</li>
                <li>Banki átutalással</li>
                <li>Számla alapján</li>
              </ul>

              <h4 className="font-semibold mt-4">5. Szerződés időtartama</h4>
              <p>
                A szerződés határozatlan időre szól, bármelyik fél 30 napos felmondási idővel megszüntetheti.
              </p>

              <h4 className="font-semibold mt-4">6. Szolgáltatások</h4>
              <p>
                A csomaghoz tartozó szolgáltatások a szerződés aláírását követően azonnal elérhetők.
              </p>
            </div>
          </ScrollArea>

          <div className="flex items-start space-x-3 py-4">
            <Checkbox
              id="terms"
              checked={termsAccepted}
              onCheckedChange={(checked) => setTermsAccepted(checked === true)}
            />
            <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
              Elolvastam és elfogadom az Általános Szerződési Feltételeket. 
              Megértettem, hogy a díjazás bevétel-alapú, és a szerződés digitális elfogadása jogilag kötelező érvényű.
            </Label>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTermsDialog(false)}>
              Mégse
            </Button>
            <Button 
              onClick={handleAcceptTerms} 
              disabled={!termsAccepted || creating}
            >
              {creating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Szerződés létrehozása...
                </>
              ) : (
                <>
                  <FileSignature className="h-4 w-4 mr-2" />
                  Szerződés elfogadása
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
