import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowRight, ArrowLeft, MapPin, Mail, Phone, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useCompanyProfile, useUpdateCompanyProfile } from '@/hooks/useCompany';
import { CompanyAddressSchema, CompanyAddress } from '@/lib/schemas/company';

interface StepAddressProps {
  onNext: () => void;
  onBack: () => void;
}

export function StepAddress({ onNext, onBack }: StepAddressProps) {
  const { data: company, isLoading } = useCompanyProfile();
  const updateCompany = useUpdateCompanyProfile();

  const form = useForm<CompanyAddress>({
    resolver: zodResolver(CompanyAddressSchema),
    defaultValues: {
      headquarters_country: company?.headquarters_country || 'HU',
      headquarters_city: company?.headquarters_city || '',
      headquarters_postal_code: company?.headquarters_postal_code || '',
      headquarters_address: company?.headquarters_address || '',
      company_email: company?.company_email || '',
      company_phone: company?.company_phone || '',
      website: company?.website || '',
    },
  });

  useEffect(() => {
    if (company) {
      form.reset({
        headquarters_country: company.headquarters_country || 'HU',
        headquarters_city: company.headquarters_city || '',
        headquarters_postal_code: company.headquarters_postal_code || '',
        headquarters_address: company.headquarters_address || '',
        company_email: company.company_email || '',
        company_phone: company.company_phone || '',
        website: company.website || '',
      });
    }
  }, [company, form]);

  const onSubmit = async (data: CompanyAddress) => {
    try {
      await updateCompany.mutateAsync(data);
      onNext();
    } catch (error) {
      console.error('Error saving address:', error);
    }
  };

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
          {/* City */}
          <FormField
            control={form.control}
            name="headquarters_city"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Város *
                </FormLabel>
                <FormControl>
                  <Input placeholder="Budapest" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Postal Code */}
          <FormField
            control={form.control}
            name="headquarters_postal_code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Irányítószám *</FormLabel>
                <FormControl>
                  <Input placeholder="1234" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Address */}
          <FormField
            control={form.control}
            name="headquarters_address"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Utca, házszám *</FormLabel>
                <FormControl>
                  <Input placeholder="Példa utca 1." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Email */}
          <FormField
            control={form.control}
            name="company_email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Céges e-mail
                </FormLabel>
                <FormControl>
                  <Input type="email" placeholder="info@ceg.hu" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Phone */}
          <FormField
            control={form.control}
            name="company_phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Telefonszám
                </FormLabel>
                <FormControl>
                  <Input placeholder="+36 1 234 5678" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Website */}
          <FormField
            control={form.control}
            name="website"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Weboldal
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://ceg.hu" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  A cég hivatalos weboldala
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-between">
          <Button type="button" variant="outline" onClick={onBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Vissza
          </Button>
          <Button type="submit" disabled={updateCompany.isPending}>
            {updateCompany.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Mentés és tovább
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </form>
    </Form>
  );
}
