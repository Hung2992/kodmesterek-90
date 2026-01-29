import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowRight, Building2, FileText, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useCompanyProfile, useCreateCompanyProfile, useUpdateCompanyProfile } from '@/hooks/useCompany';
import { CompanyBasicInfoSchema, CompanyBasicInfo, COMPANY_TYPE_LABELS, CompanyType } from '@/lib/schemas/company';

interface StepBasicInfoProps {
  onNext: () => void;
}

export function StepBasicInfo({ onNext }: StepBasicInfoProps) {
  const { data: company, isLoading } = useCompanyProfile();
  const createCompany = useCreateCompanyProfile();
  const updateCompany = useUpdateCompanyProfile();

  const form = useForm<CompanyBasicInfo>({
    resolver: zodResolver(CompanyBasicInfoSchema),
    defaultValues: {
      legal_name: company?.legal_name || '',
      trade_name: company?.trade_name || '',
      company_type: (company?.company_type as CompanyType) || 'kft',
      tax_number: company?.tax_number || '',
      eu_vat_number: company?.eu_vat_number || '',
      registration_number: company?.registration_number || '',
    },
  });

  const onSubmit = async (data: CompanyBasicInfo) => {
    try {
      if (company) {
        await updateCompany.mutateAsync(data);
      } else {
        await createCompany.mutateAsync(data);
      }
      onNext();
    } catch (error) {
      console.error('Error saving company info:', error);
    }
  };

  const isPending = createCompany.isPending || updateCompany.isPending;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Legal Name */}
          <FormField
            control={form.control}
            name="legal_name"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Hivatalos cégnév *
                </FormLabel>
                <FormControl>
                  <Input placeholder="Példa Kft." {...field} />
                </FormControl>
                <FormDescription>
                  A cégjegyzékben szereplő hivatalos név
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Trade Name */}
          <FormField
            control={form.control}
            name="trade_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kereskedelmi név</FormLabel>
                <FormControl>
                  <Input placeholder="Brand Név" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Opcionális márkanév
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Company Type */}
          <FormField
            control={form.control}
            name="company_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Cégforma *
                </FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Válasszon cégformát" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(Object.entries(COMPANY_TYPE_LABELS) as [CompanyType, string][]).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Tax Number */}
          <FormField
            control={form.control}
            name="tax_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Hash className="h-4 w-4" />
                  Adószám
                </FormLabel>
                <FormControl>
                  <Input placeholder="12345678-1-23" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Magyar adószám formátum
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* EU VAT Number */}
          <FormField
            control={form.control}
            name="eu_vat_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>EU ÁFA szám</FormLabel>
                <FormControl>
                  <Input placeholder="HU12345678" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Közösségi adószám
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Registration Number */}
          <FormField
            control={form.control}
            name="registration_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cégjegyzékszám</FormLabel>
                <FormControl>
                  <Input placeholder="01-09-123456" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  A cégbírósági bejegyzés száma
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Mentés és tovább
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </form>
    </Form>
  );
}
