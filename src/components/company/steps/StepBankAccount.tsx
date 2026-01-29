import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowRight, ArrowLeft, Building, CreditCard, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  useCompanyProfile, 
  useCompanyBankAccounts, 
  useCreateBankAccount, 
  useDeleteBankAccount 
} from '@/hooks/useCompany';
import { BankAccountSchema, BankAccount } from '@/lib/schemas/company';

interface StepBankAccountProps {
  onNext: () => void;
  onBack: () => void;
}

export function StepBankAccount({ onNext, onBack }: StepBankAccountProps) {
  const { data: company, isLoading: companyLoading } = useCompanyProfile();
  const { data: bankAccounts, isLoading: accountsLoading } = useCompanyBankAccounts(company?.id);
  const createBankAccount = useCreateBankAccount();
  const deleteBankAccount = useDeleteBankAccount();

  const form = useForm<BankAccount>({
    resolver: zodResolver(BankAccountSchema),
    defaultValues: {
      bank_name: '',
      account_holder_name: company?.legal_name || '',
      iban: '',
      swift_bic: '',
      currency: 'EUR',
      is_primary: true,
    },
  });

  const onSubmit = async (data: BankAccount) => {
    if (!company?.id) return;
    
    try {
      await createBankAccount.mutateAsync({
        companyId: company.id,
        account: data,
      });
      form.reset({
        bank_name: '',
        account_holder_name: company.legal_name || '',
        iban: '',
        swift_bic: '',
        currency: 'EUR',
        is_primary: false, // Next accounts are not primary by default
      });
    } catch (error) {
      console.error('Error adding bank account:', error);
    }
  };

  const handleDelete = async (accountId: string) => {
    if (!company?.id) return;
    
    try {
      await deleteBankAccount.mutateAsync({
        accountId,
        companyId: company.id,
      });
    } catch (error) {
      console.error('Error deleting bank account:', error);
    }
  };

  const isLoading = companyLoading || accountsLoading;
  const hasBankAccount = bankAccounts && bankAccounts.length > 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Existing Bank Accounts */}
      {hasBankAccount && (
        <div className="space-y-3">
          <h4 className="font-medium">Meglévő bankszámlák</h4>
          {bankAccounts.map((account) => (
            <Card key={account.id} className="border-green-500/20 bg-green-500/5">
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{account.bank_name}</span>
                      {account.is_primary && (
                        <Badge variant="secondary" className="text-xs">Elsődleges</Badge>
                      )}
                      {account.is_verified && (
                        <Badge variant="outline" className="text-xs text-green-600">Ellenőrzött</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{account.account_holder_name}</p>
                    <p className="text-sm font-mono">{account.iban}</p>
                    {account.swift_bic && (
                      <p className="text-xs text-muted-foreground">SWIFT/BIC: {account.swift_bic}</p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(account.id)}
                    disabled={deleteBankAccount.isPending}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Bank Account Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            {hasBankAccount ? 'További bankszámla hozzáadása' : 'Bankszámla hozzáadása'}
          </CardTitle>
          <CardDescription>
            Adja meg a cég bankszámla adatait a pénzügyi műveletek végrehajtásához
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Bank Name */}
                <FormField
                  control={form.control}
                  name="bank_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank neve *</FormLabel>
                      <FormControl>
                        <Input placeholder="OTP Bank" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Account Holder Name */}
                <FormField
                  control={form.control}
                  name="account_holder_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Számlatulajdonos neve *</FormLabel>
                      <FormControl>
                        <Input placeholder="Példa Kft." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* IBAN */}
                <FormField
                  control={form.control}
                  name="iban"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>IBAN *</FormLabel>
                      <FormControl>
                        <Input placeholder="HU42117730161111101800000000" className="font-mono" {...field} />
                      </FormControl>
                      <FormDescription>
                        A bankszámla nemzetközi azonosítója
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* SWIFT/BIC */}
                <FormField
                  control={form.control}
                  name="swift_bic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SWIFT/BIC kód</FormLabel>
                      <FormControl>
                        <Input placeholder="OTPVHUHB" className="font-mono" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormDescription>
                        Nemzetközi átutalásokhoz szükséges
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Currency */}
                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pénznem</FormLabel>
                      <FormControl>
                        <Input placeholder="EUR" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" disabled={createBankAccount.isPending}>
                {createBankAccount.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Bankszámla hozzáadása
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Vissza
        </Button>
        <Button onClick={onNext} disabled={!hasBankAccount}>
          Tovább az összegzéshez
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
