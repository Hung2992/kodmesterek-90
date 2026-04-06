import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CreditCard, Loader2, Shield, Zap, AlertTriangle } from 'lucide-react';
import { usePaymentSystem } from '@/hooks/usePaymentSystem';

interface PaymentFormProps {
  mode?: 'mock' | 'stripe';
  defaultAmount?: number;
  defaultCurrency?: string;
  onSuccess?: (result: unknown) => void;
  onError?: (error: string) => void;
}

const TEST_CARDS = [
  { number: '4242 4242 4242 4242', label: 'Sikeres fizetés', color: 'bg-green-500/10 text-green-700' },
  { number: '4000 0000 0000 0002', label: 'Elutasított kártya', color: 'bg-red-500/10 text-red-700' },
  { number: '4000 0000 0000 9995', label: 'Nincs fedezet', color: 'bg-orange-500/10 text-orange-700' },
  { number: '4000 0000 0000 0069', label: 'Lejárt kártya', color: 'bg-red-500/10 text-red-700' },
];

export const PaymentForm: React.FC<PaymentFormProps> = ({
  mode = 'mock',
  defaultAmount = 0,
  defaultCurrency = 'HUF',
  onSuccess,
  onError,
}) => {
  const { createPayment, loading } = usePaymentSystem(mode);
  const [amount, setAmount] = useState(defaultAmount > 0 ? String(defaultAmount) : '');
  const [currency, setCurrency] = useState(defaultCurrency);
  const [description, setDescription] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [method, setMethod] = useState('card');

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(' ') : cleaned;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) return;
    if (!description.trim()) return;

    const result = await createPayment({
      amount: numAmount,
      currency,
      method,
      description: description.trim(),
      cardNumber: cardNumber.replace(/\s/g, ''),
    });

    if (result.success) {
      onSuccess?.(result);
      setAmount('');
      setDescription('');
      setCardNumber('');
    } else {
      onError?.(result.error || 'Payment failed');
    }
  };

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Fizetés
            </CardTitle>
            <CardDescription>
              {mode === 'mock' ? 'Teszt fizetési rendszer' : 'Stripe fizetés'}
            </CardDescription>
          </div>
          <Badge variant={mode === 'mock' ? 'secondary' : 'default'} className="gap-1">
            {mode === 'mock' ? (
              <><Zap className="h-3 w-3" /> Mock</>
            ) : (
              <><Shield className="h-3 w-3" /> Stripe</>
            )}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="pay-amount">Összeg</Label>
              <Input
                id="pay-amount"
                type="number"
                placeholder="10000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                step="1"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pay-currency">Pénznem</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger id="pay-currency"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="HUF">HUF</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pay-desc">Leírás</Label>
            <Input
              id="pay-desc"
              placeholder="pl. Premium előfizetés"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pay-method">Fizetési mód</Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger id="pay-method"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="card">Bankkártya</SelectItem>
                <SelectItem value="bank_transfer">Banki átutalás</SelectItem>
                <SelectItem value="paypal">PayPal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {method === 'card' && (
            <div className="space-y-2">
              <Label htmlFor="pay-card">Kártyaszám</Label>
              <Input
                id="pay-card"
                placeholder="4242 4242 4242 4242"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                maxLength={19}
              />
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading || !amount || !description}>
            {loading ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Feldolgozás...</>
            ) : (
              <>Fizetés: {amount ? `${Number(amount).toLocaleString('hu-HU')} ${currency}` : '...'}</>
            )}
          </Button>
        </form>

        {mode === 'mock' && (
          <>
            <Separator className="my-4" />
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> Teszt kártyaszámok
              </p>
              <div className="grid gap-1.5">
                {TEST_CARDS.map((card) => (
                  <button
                    key={card.number}
                    type="button"
                    onClick={() => setCardNumber(card.number)}
                    className={`text-xs px-2 py-1.5 rounded-md text-left flex justify-between items-center ${card.color} hover:opacity-80 transition-opacity`}
                  >
                    <code className="font-mono">{card.number}</code>
                    <span>{card.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
