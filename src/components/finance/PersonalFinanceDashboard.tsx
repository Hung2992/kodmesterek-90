import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { useUserBalance } from '@/hooks/useUserBalance';
import { useUserBankAccounts, useAddBankAccount, useDeleteBankAccount } from '@/hooks/useUserBankAccounts';
import { usePayoutRequests, usePayoutSettings, useCreatePayoutRequest } from '@/hooks/usePayoutRequests';
import { Wallet, Building2, ArrowUpRight, Clock, CheckCircle2, XCircle, Plus, Trash2, Loader2, Banknote } from 'lucide-react';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';

const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ReactNode }> = {
  pending: { label: 'Függőben', variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
  approved: { label: 'Jóváhagyva', variant: 'default', icon: <CheckCircle2 className="h-3 w-3" /> },
  paid: { label: 'Kifizetve', variant: 'default', icon: <CheckCircle2 className="h-3 w-3" /> },
  rejected: { label: 'Elutasítva', variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
};

export function PersonalFinanceDashboard() {
  const { data: balance, isLoading: balanceLoading } = useUserBalance();
  const { data: bankAccounts, isLoading: accountsLoading } = useUserBankAccounts();
  const { data: payouts, isLoading: payoutsLoading } = usePayoutRequests();
  const { data: settings } = usePayoutSettings();
  const createPayout = useCreatePayoutRequest();
  const addBankAccount = useAddBankAccount();
  const deleteBankAccount = useDeleteBankAccount();

  const [payoutOpen, setPayoutOpen] = useState(false);
  const [bankOpen, setBankOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutAccountId, setPayoutAccountId] = useState('');
  const [payoutNotes, setPayoutNotes] = useState('');

  const [bankForm, setBankForm] = useState({
    bank_name: '',
    account_holder_name: '',
    iban: '',
    swift_bic: '',
    currency: 'HUF',
    is_primary: false,
  });

  const handleCreatePayout = async () => {
    const amount = Number(payoutAmount);
    if (!amount || !payoutAccountId) return;
    await createPayout.mutateAsync({
      bank_account_id: payoutAccountId,
      amount,
      notes: payoutNotes || undefined,
    });
    setPayoutOpen(false);
    setPayoutAmount('');
    setPayoutNotes('');
  };

  const handleAddBank = async () => {
    if (!bankForm.bank_name || !bankForm.iban || !bankForm.account_holder_name) return;
    await addBankAccount.mutateAsync({
      ...bankForm,
      is_primary: (bankAccounts?.length ?? 0) === 0 ? true : bankForm.is_primary,
    });
    setBankOpen(false);
    setBankForm({ bank_name: '', account_holder_name: '', iban: '', swift_bic: '', currency: 'HUF', is_primary: false });
  };

  const primaryAccount = bankAccounts?.find(a => a.is_primary);
  const isLoading = balanceLoading || accountsLoading || payoutsLoading;

  return (
    <div className="space-y-6">
      {/* Balance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Wallet className="h-4 w-4" /> Elérhető egyenleg
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">
              {balanceLoading ? '...' : `${Number(balance?.available_balance ?? 0).toLocaleString()} ${balance?.currency ?? 'HUF'}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Clock className="h-4 w-4" /> Függőben lévő
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-muted-foreground">
              {balanceLoading ? '...' : `${Number(balance?.pending_balance ?? 0).toLocaleString()} ${balance?.currency ?? 'HUF'}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <ArrowUpRight className="h-4 w-4" /> Összes kifizetés
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-muted-foreground">
              {balanceLoading ? '...' : `${Number(balance?.total_withdrawn ?? 0).toLocaleString()} ${balance?.currency ?? 'HUF'}`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Bank Accounts + New Payout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bank accounts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5" /> Bankszámlák
              </CardTitle>
              <CardDescription>Regisztrált bankszámláid a kifizetéshez</CardDescription>
            </div>
            <Dialog open={bankOpen} onOpenChange={setBankOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline"><Plus className="h-4 w-4 mr-1" /> Új számla</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Bankszámla hozzáadása</DialogTitle>
                  <DialogDescription>Add meg a bankszámlád adatait a kifizetéshez.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div><Label>Bank neve</Label><Input value={bankForm.bank_name} onChange={e => setBankForm(p => ({ ...p, bank_name: e.target.value }))} placeholder="pl. OTP Bank" /></div>
                  <div><Label>Számlatulajdonos neve</Label><Input value={bankForm.account_holder_name} onChange={e => setBankForm(p => ({ ...p, account_holder_name: e.target.value }))} /></div>
                  <div><Label>IBAN</Label><Input value={bankForm.iban} onChange={e => setBankForm(p => ({ ...p, iban: e.target.value }))} placeholder="HU12 3456 7890 1234 5678 0000 0000" /></div>
                  <div><Label>SWIFT/BIC (opcionális)</Label><Input value={bankForm.swift_bic} onChange={e => setBankForm(p => ({ ...p, swift_bic: e.target.value }))} placeholder="OTPVHUHB" /></div>
                  <div><Label>Pénznem</Label>
                    <Select value={bankForm.currency} onValueChange={v => setBankForm(p => ({ ...p, currency: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="HUF">HUF</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleAddBank} disabled={addBankAccount.isPending}>
                    {addBankAccount.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Mentés
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {accountsLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : !bankAccounts?.length ? (
              <p className="text-muted-foreground text-sm text-center py-8">Még nincs regisztrált bankszámlád. Adj hozzá egyet a kifizetéshez.</p>
            ) : (
              <div className="space-y-3">
                {bankAccounts.map(account => (
                  <div key={account.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{account.bank_name}</span>
                        {account.is_primary && <Badge variant="secondary" className="text-xs">Elsődleges</Badge>}
                        <Badge variant="outline" className="text-xs">{account.currency}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">{account.iban}</p>
                      <p className="text-xs text-muted-foreground">{account.account_holder_name}</p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => deleteBankAccount.mutate(account.id)}
                      disabled={deleteBankAccount.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* New Payout */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Banknote className="h-5 w-5" /> Kifizetés igénylése
            </CardTitle>
            <CardDescription>
              {settings?.auto_approve_enabled
                ? `${Number(settings.auto_approve_threshold).toLocaleString()} ${settings.payout_currency} alatt automatikus jóváhagyás`
                : 'Minden kifizetés admin jóváhagyást igényel'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!bankAccounts?.length ? (
              <p className="text-muted-foreground text-sm">Először adj hozzá egy bankszámlát.</p>
            ) : (
              <>
                <div>
                  <Label>Bankszámla</Label>
                  <Select value={payoutAccountId} onValueChange={setPayoutAccountId}>
                    <SelectTrigger><SelectValue placeholder="Válassz bankszámlát" /></SelectTrigger>
                    <SelectContent>
                      {bankAccounts.map(a => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.bank_name} – {a.iban.slice(-8)} {a.is_primary ? '(elsődleges)' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Összeg ({balance?.currency ?? 'HUF'})</Label>
                  <Input
                    type="number"
                    value={payoutAmount}
                    onChange={e => setPayoutAmount(e.target.value)}
                    placeholder={settings ? `Min: ${Number(settings.min_payout_amount).toLocaleString()}` : ''}
                    min={settings?.min_payout_amount ?? 1000}
                    max={Math.min(settings?.max_payout_amount ?? 5000000, Number(balance?.available_balance ?? 0))}
                  />
                  {settings && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Min: {Number(settings.min_payout_amount).toLocaleString()} – Max: {Number(settings.max_payout_amount).toLocaleString()} {settings.payout_currency}
                    </p>
                  )}
                </div>
                <div>
                  <Label>Megjegyzés (opcionális)</Label>
                  <Textarea value={payoutNotes} onChange={e => setPayoutNotes(e.target.value)} rows={2} />
                </div>
                <Button
                  className="w-full"
                  onClick={handleCreatePayout}
                  disabled={
                    createPayout.isPending ||
                    !payoutAccountId ||
                    !payoutAmount ||
                    Number(payoutAmount) <= 0 ||
                    Number(payoutAmount) > Number(balance?.available_balance ?? 0)
                  }
                >
                  {createPayout.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Kifizetés igénylése
                </Button>
                {Number(payoutAmount) > Number(balance?.available_balance ?? 0) && payoutAmount && (
                  <p className="text-xs text-destructive">Nincs elegendő egyenleg.</p>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payout History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Kifizetési előzmények</CardTitle>
          <CardDescription>Korábbi és függőben lévő kifizetéseid</CardDescription>
        </CardHeader>
        <CardContent>
          {payoutsLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : !payouts?.length ? (
            <p className="text-muted-foreground text-sm text-center py-8">Még nincs kifizetési előzményed.</p>
          ) : (
            <div className="space-y-2">
              {payouts.map(payout => {
                const st = statusConfig[payout.status] ?? statusConfig.pending;
                return (
                  <div key={payout.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{Number(payout.amount).toLocaleString()} {payout.currency}</span>
                        <Badge variant={st.variant} className="flex items-center gap-1 text-xs">
                          {st.icon} {st.label}
                        </Badge>
                        {payout.auto_approved && <Badge variant="outline" className="text-xs">Auto</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(payout.created_at), 'yyyy. MMM dd. HH:mm', { locale: hu })}
                        {payout.approval_type === 'threshold' && ' · Küszöb alapú'}
                      </p>
                      {payout.rejection_reason && (
                        <p className="text-xs text-destructive">Elutasítás oka: {payout.rejection_reason}</p>
                      )}
                      {payout.payment_reference && (
                        <p className="text-xs text-muted-foreground">Ref: {payout.payment_reference}</p>
                      )}
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      {payout.paid_at && <p>Kifizetve: {format(new Date(payout.paid_at), 'MMM dd.', { locale: hu })}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
