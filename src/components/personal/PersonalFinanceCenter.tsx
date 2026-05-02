import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { usePersonalFinance, type IncomeEntry, type Investment, type StripeOffer } from '@/hooks/usePersonalFinance';
import { TrendingUp, TrendingDown, Wallet, Plus, Trash2, Copy, Power } from 'lucide-react';
import { toast } from 'sonner';

const fmt = (n: number, c = 'HUF') => new Intl.NumberFormat('hu-HU', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n);

export default function PersonalFinanceCenter() {
  const pf = usePersonalFinance();

  // Income totals
  const totals = useMemo(() => {
    const byCurrency: Record<string, number> = {};
    pf.income.forEach((i) => { byCurrency[i.currency] = (byCurrency[i.currency] || 0) + Number(i.amount); });
    const thisMonth = pf.income.filter((i) => new Date(i.received_at).getMonth() === new Date().getMonth() && new Date(i.received_at).getFullYear() === new Date().getFullYear());
    const monthByCurrency: Record<string, number> = {};
    thisMonth.forEach((i) => { monthByCurrency[i.currency] = (monthByCurrency[i.currency] || 0) + Number(i.amount); });
    return { byCurrency, monthByCurrency };
  }, [pf.income]);

  // Investment summary
  const portfolio = useMemo(() => {
    const active = pf.investments.filter((i) => !i.sold);
    let cost = 0, value = 0;
    active.forEach((i) => {
      cost += Number(i.buy_price) * Number(i.quantity);
      value += (Number(i.current_price ?? i.buy_price)) * Number(i.quantity);
    });
    return { cost, value, profit: value - cost, count: active.length };
  }, [pf.investments]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-muted-foreground text-sm"><Wallet className="h-4 w-4"/> Összes bevétel</div>
          <div className="mt-2 space-y-1">
            {Object.keys(totals.byCurrency).length === 0 && <div className="text-2xl font-bold">Nincs adat</div>}
            {Object.entries(totals.byCurrency).map(([c, v]) => (
              <div key={c} className="text-2xl font-bold">{fmt(v, c)}</div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 text-muted-foreground text-sm"><TrendingUp className="h-4 w-4"/> Ezen a hónapon</div>
          <div className="mt-2 space-y-1">
            {Object.keys(totals.monthByCurrency).length === 0 && <div className="text-2xl font-bold">Nincs adat</div>}
            {Object.entries(totals.monthByCurrency).map(([c, v]) => (
              <div key={c} className="text-2xl font-bold">{fmt(v, c)}</div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            {portfolio.profit >= 0 ? <TrendingUp className="h-4 w-4"/> : <TrendingDown className="h-4 w-4"/>} Portfolió ({portfolio.count})
          </div>
          <div className="text-2xl font-bold mt-2">{fmt(portfolio.value, 'EUR')}</div>
          <div className={`text-sm ${portfolio.profit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {portfolio.profit >= 0 ? '+' : ''}{fmt(portfolio.profit, 'EUR')}
          </div>
        </Card>
      </div>

      <Tabs defaultValue="income" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="income">Bevételek</TabsTrigger>
          <TabsTrigger value="investments">Befektetések</TabsTrigger>
          <TabsTrigger value="offers">Stripe ajánlatok</TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="space-y-4">
          <IncomeForm onAdd={pf.addIncome} />
          <IncomeList items={pf.income} onDelete={pf.deleteIncome} />
        </TabsContent>

        <TabsContent value="investments" className="space-y-4">
          <InvestmentForm onAdd={pf.addInvestment} />
          <InvestmentList items={pf.investments} onUpdate={pf.updateInvestment} onDelete={pf.deleteInvestment} />
        </TabsContent>

        <TabsContent value="offers" className="space-y-4">
          <OfferForm onAdd={pf.addOffer} />
          <OfferList items={pf.offers} onToggle={pf.toggleOffer} onDelete={pf.deleteOffer} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ============ Income ============
function IncomeForm({ onAdd }: { onAdd: (e: Omit<IncomeEntry, 'id' | 'created_at'>) => Promise<boolean> }) {
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('HUF');
  const [source, setSource] = useState('');
  const [category, setCategory] = useState('freelance');
  const [description, setDescription] = useState('');
  const [recurring, setRecurring] = useState(false);

  const submit = async () => {
    const amt = parseFloat(amount);
    if (!amt || !source) { toast.error('Összeg és forrás kötelező'); return; }
    const ok = await onAdd({
      amount: amt, currency, source, category, description: description || null,
      received_at: new Date().toISOString(), is_recurring: recurring,
    });
    if (ok) { setAmount(''); setSource(''); setDescription(''); }
  };

  return (
    <Card className="p-5 space-y-3">
      <h3 className="font-semibold">Új bevétel rögzítése</h3>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div><Label>Összeg</Label><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="50000"/></div>
        <div><Label>Deviza</Label>
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger><SelectValue/></SelectTrigger>
            <SelectContent>
              <SelectItem value="HUF">HUF</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div><Label>Forrás</Label><Input value={source} onChange={(e) => setSource(e.target.value)} placeholder="Ügyfél XY / Stripe / Banki utalás"/></div>
        <div><Label>Kategória</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger><SelectValue/></SelectTrigger>
            <SelectContent>
              <SelectItem value="freelance">Freelance</SelectItem>
              <SelectItem value="product_sale">Termék eladás</SelectItem>
              <SelectItem value="subscription">Előfizetés</SelectItem>
              <SelectItem value="investment_return">Befektetési hozam</SelectItem>
              <SelectItem value="salary">Fizetés</SelectItem>
              <SelectItem value="other">Egyéb</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div><Label>Leírás (opcionális)</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}/></div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Switch checked={recurring} onCheckedChange={setRecurring} id="rec"/>
          <Label htmlFor="rec">Ismétlődő</Label>
        </div>
        <Button onClick={submit}><Plus className="h-4 w-4 mr-1"/>Hozzáadás</Button>
      </div>
    </Card>
  );
}

function IncomeList({ items, onDelete }: { items: IncomeEntry[]; onDelete: (id: string) => void }) {
  if (items.length === 0) return <Card className="p-8 text-center text-muted-foreground">Nincs adat</Card>;
  return (
    <Card className="divide-y">
      {items.map((i) => (
        <div key={i.id} className="p-4 flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold">{fmt(Number(i.amount), i.currency)}</span>
              <Badge variant="secondary">{i.category}</Badge>
              {i.is_recurring && <Badge variant="outline">Ismétlődő</Badge>}
            </div>
            <div className="text-sm text-muted-foreground truncate">{i.source} • {new Date(i.received_at).toLocaleDateString('hu-HU')}</div>
            {i.description && <div className="text-xs text-muted-foreground mt-1">{i.description}</div>}
          </div>
          <Button variant="ghost" size="icon" onClick={() => onDelete(i.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
        </div>
      ))}
    </Card>
  );
}

// ============ Investments ============
function InvestmentForm({ onAdd }: { onAdd: (i: Omit<Investment, 'id'>) => Promise<boolean> }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('crypto');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('EUR');

  const submit = async () => {
    const q = parseFloat(qty), p = parseFloat(price);
    if (!name || !q || !p) { toast.error('Név, mennyiség és vételár kötelező'); return; }
    const ok = await onAdd({
      asset_name: name, asset_type: type, quantity: q, buy_price: p,
      current_price: p, currency, purchase_date: new Date().toISOString(),
      sold: false, sold_price: null, notes: null,
    });
    if (ok) { setName(''); setQty(''); setPrice(''); }
  };

  return (
    <Card className="p-5 space-y-3">
      <h3 className="font-semibold">Új befektetés</h3>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <div><Label>Eszköz</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="BTC, AAPL..."/></div>
        <div><Label>Típus</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger><SelectValue/></SelectTrigger>
            <SelectContent>
              <SelectItem value="crypto">Kripto</SelectItem>
              <SelectItem value="stock">Részvény</SelectItem>
              <SelectItem value="real_estate">Ingatlan</SelectItem>
              <SelectItem value="other">Egyéb</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div><Label>Mennyiség</Label><Input type="number" step="any" value={qty} onChange={(e) => setQty(e.target.value)}/></div>
        <div><Label>Vételár (db)</Label><Input type="number" step="any" value={price} onChange={(e) => setPrice(e.target.value)}/></div>
        <div><Label>Deviza</Label>
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger><SelectValue/></SelectTrigger>
            <SelectContent>
              <SelectItem value="EUR">EUR</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="HUF">HUF</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button onClick={submit}><Plus className="h-4 w-4 mr-1"/>Hozzáadás</Button>
    </Card>
  );
}

function InvestmentList({ items, onUpdate, onDelete }: { items: Investment[]; onUpdate: (id: string, p: Partial<Investment>) => void; onDelete: (id: string) => void }) {
  if (items.length === 0) return <Card className="p-8 text-center text-muted-foreground">Nincs adat</Card>;
  return (
    <Card className="divide-y">
      {items.map((i) => {
        const cost = Number(i.buy_price) * Number(i.quantity);
        const cur = Number(i.current_price ?? i.buy_price) * Number(i.quantity);
        const profit = cur - cost;
        return (
          <div key={i.id} className="p-4 flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold">{i.asset_name}</span>
                <Badge variant="secondary">{i.asset_type}</Badge>
                {i.sold && <Badge>Eladva</Badge>}
              </div>
              <div className="text-sm text-muted-foreground">
                {i.quantity} db @ {fmt(Number(i.buy_price), i.currency)} = {fmt(cost, i.currency)}
              </div>
              <div className={`text-sm ${profit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                Jelen: {fmt(cur, i.currency)} ({profit >= 0 ? '+' : ''}{fmt(profit, i.currency)})
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number" step="any"
                className="w-24"
                placeholder="Akt. ár"
                defaultValue={i.current_price ?? ''}
                onBlur={(e) => {
                  const v = parseFloat(e.target.value);
                  if (v && v !== Number(i.current_price)) onUpdate(i.id, { current_price: v });
                }}
              />
              <Button variant="ghost" size="icon" onClick={() => onDelete(i.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
            </div>
          </div>
        );
      })}
    </Card>
  );
}

// ============ Stripe Offers ============
function OfferForm({ onAdd }: { onAdd: (o: Omit<StripeOffer, 'id' | 'created_at'>) => Promise<string | null> }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<'payment' | 'subscription' | 'custom'>('payment');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('eur');
  const [stripePriceId, setStripePriceId] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [interval, setInterval] = useState('month');

  const submit = async () => {
    if (!name) { toast.error('Név kötelező'); return; }
    if (mode === 'subscription' && !stripePriceId) { toast.error('Subscription esetén Stripe Price ID kötelező'); return; }
    if (mode === 'payment' && !price && !stripePriceId) { toast.error('Egyszeri fizetésnél ár vagy Price ID kötelező'); return; }
    await onAdd({
      name, description: description || null, mode,
      price_amount: price ? parseFloat(price) : null,
      currency: currency.toLowerCase(),
      stripe_price_id: stripePriceId || null,
      active: true,
      allow_custom_amount: mode === 'custom',
      min_amount: minAmount ? parseFloat(minAmount) : null,
      interval: mode === 'subscription' ? interval : null,
    });
    setName(''); setDescription(''); setPrice(''); setStripePriceId(''); setMinAmount('');
  };

  return (
    <Card className="p-5 space-y-3">
      <h3 className="font-semibold">Új Stripe ajánlat (vevőknek megosztható link)</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div><Label>Név</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Konzultáció / E-book / Premium"/></div>
        <div><Label>Mód</Label>
          <Select value={mode} onValueChange={(v) => setMode(v as 'payment' | 'subscription' | 'custom')}>
            <SelectTrigger><SelectValue/></SelectTrigger>
            <SelectContent>
              <SelectItem value="payment">Egyszeri</SelectItem>
              <SelectItem value="subscription">Előfizetés</SelectItem>
              <SelectItem value="custom">Egyedi összeg (donation)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div><Label>Leírás</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}/></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {mode !== 'subscription' && (
          <div><Label>{mode === 'custom' ? 'Min. összeg' : 'Ár'}</Label>
            <Input type="number" step="any" value={mode === 'custom' ? minAmount : price} onChange={(e) => mode === 'custom' ? setMinAmount(e.target.value) : setPrice(e.target.value)}/>
          </div>
        )}
        <div><Label>Deviza</Label>
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger><SelectValue/></SelectTrigger>
            <SelectContent>
              <SelectItem value="eur">EUR</SelectItem>
              <SelectItem value="usd">USD</SelectItem>
              <SelectItem value="huf">HUF</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {mode === 'subscription' && (
          <div className="md:col-span-2"><Label>Stripe Price ID (előfizetéshez kötelező – Stripe Dashboardból)</Label>
            <Input value={stripePriceId} onChange={(e) => setStripePriceId(e.target.value)} placeholder="price_..."/>
          </div>
        )}
        {mode === 'payment' && (
          <div><Label>Stripe Price ID (opc.)</Label>
            <Input value={stripePriceId} onChange={(e) => setStripePriceId(e.target.value)} placeholder="price_..."/>
          </div>
        )}
      </div>
      <Button onClick={submit}><Plus className="h-4 w-4 mr-1"/>Létrehozás</Button>
    </Card>
  );
}

function OfferList({ items, onToggle, onDelete }: { items: StripeOffer[]; onToggle: (id: string, active: boolean) => void; onDelete: (id: string) => void }) {
  if (items.length === 0) return <Card className="p-8 text-center text-muted-foreground">Nincs adat – hozz létre egy ajánlatot!</Card>;

  const copyLink = (id: string) => {
    const url = `${window.location.origin}/buy/${id}`;
    navigator.clipboard.writeText(url);
    toast.success('Link másolva: ' + url);
  };

  return (
    <Card className="divide-y">
      {items.map((o) => (
        <div key={o.id} className="p-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold">{o.name}</span>
              <Badge variant="secondary">{o.mode}</Badge>
              {!o.active && <Badge variant="destructive">Inaktív</Badge>}
            </div>
            <div className="text-sm text-muted-foreground">
              {o.mode === 'subscription' && `Előfizetés / ${o.interval} • Price: ${o.stripe_price_id}`}
              {o.mode === 'payment' && o.price_amount && `${o.price_amount} ${o.currency.toUpperCase()}`}
              {o.mode === 'custom' && `Egyedi (min. ${o.min_amount ?? 0} ${o.currency.toUpperCase()})`}
            </div>
            {o.description && <div className="text-xs text-muted-foreground mt-1">{o.description}</div>}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => copyLink(o.id)}><Copy className="h-4 w-4 mr-1"/>Link</Button>
            <Button variant="ghost" size="icon" onClick={() => onToggle(o.id, !o.active)}><Power className={`h-4 w-4 ${o.active ? 'text-green-500' : ''}`}/></Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(o.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
          </div>
        </div>
      ))}
    </Card>
  );
}
