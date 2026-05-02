import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface PublicOffer {
  id: string;
  name: string;
  description: string | null;
  mode: string;
  price_amount: number | null;
  currency: string;
  allow_custom_amount: boolean;
  min_amount: number | null;
  interval: string | null;
  active: boolean;
}

export default function BuyOfferPage() {
  const { offerId } = useParams<{ offerId: string }>();
  const [offer, setOffer] = useState<PublicOffer | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [email, setEmail] = useState('');
  const [customAmount, setCustomAmount] = useState('');

  useEffect(() => {
    if (!offerId) return;
    supabase
      .from('personal_stripe_offers')
      .select('id, name, description, mode, price_amount, currency, allow_custom_amount, min_amount, interval, active')
      .eq('id', offerId)
      .eq('active', true)
      .maybeSingle()
      .then(({ data }) => {
        setOffer(data as PublicOffer | null);
        setLoading(false);
      });
  }, [offerId]);

  const checkout = async () => {
    if (!offer) return;
    setPaying(true);
    try {
      const { data, error } = await supabase.functions.invoke('personal-checkout', {
        body: {
          offerId: offer.id,
          customAmount: offer.mode === 'custom' ? parseFloat(customAmount) : undefined,
          buyerEmail: email || undefined,
        },
      });
      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Hiba');
      setPaying(false);
    }
  };

  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="animate-spin h-8 w-8"/></div>;
  if (!offer) return <div className="min-h-screen grid place-items-center"><Card className="p-8 max-w-md">Az ajánlat nem található vagy inaktív.</Card></div>;

  const symbol = offer.currency.toUpperCase();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="p-8 max-w-md w-full space-y-5">
        <div>
          <h1 className="text-2xl font-bold">{offer.name}</h1>
          {offer.description && <p className="text-muted-foreground mt-2">{offer.description}</p>}
        </div>

        <div className="text-3xl font-bold">
          {offer.mode === 'subscription' && <>Előfizetés / {offer.interval}</>}
          {offer.mode === 'payment' && offer.price_amount && <>{offer.price_amount} {symbol}</>}
          {offer.mode === 'custom' && <>Egyedi összeg</>}
        </div>

        <div className="space-y-3">
          <div>
            <Label htmlFor="email">Email (számlához)</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="te@email.com"/>
          </div>
          {offer.mode === 'custom' && (
            <div>
              <Label htmlFor="amt">Összeg ({symbol}) {offer.min_amount && `– min. ${offer.min_amount}`}</Label>
              <Input id="amt" type="number" step="any" value={customAmount} onChange={(e) => setCustomAmount(e.target.value)}/>
            </div>
          )}
        </div>

        <Button onClick={checkout} disabled={paying} className="w-full" size="lg">
          {paying ? <Loader2 className="animate-spin h-4 w-4 mr-2"/> : null}
          Fizetés Stripe-pal
        </Button>

        <p className="text-xs text-muted-foreground text-center">Biztonságos fizetés a Stripe rendszerén keresztül.</p>
      </Card>
    </div>
  );
}
