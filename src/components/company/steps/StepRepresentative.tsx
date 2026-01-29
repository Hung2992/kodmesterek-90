import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowRight, ArrowLeft, User, Briefcase, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useCompanyProfile, useUpdateCompanyProfile } from '@/hooks/useCompany';
import { LegalRepresentativeSchema, LegalRepresentative } from '@/lib/schemas/company';

interface StepRepresentativeProps {
  onNext: () => void;
  onBack: () => void;
}

export function StepRepresentative({ onNext, onBack }: StepRepresentativeProps) {
  const { data: company, isLoading } = useCompanyProfile();
  const updateCompany = useUpdateCompanyProfile();

  const form = useForm<LegalRepresentative>({
    resolver: zodResolver(LegalRepresentativeSchema),
    defaultValues: {
      representative_name: company?.representative_name || '',
      representative_title: company?.representative_title || '',
      representative_email: company?.representative_email || '',
    },
  });

  useEffect(() => {
    if (company) {
      form.reset({
        representative_name: company.representative_name || '',
        representative_title: company.representative_title || '',
        representative_email: company.representative_email || '',
      });
    }
  }, [company, form]);

  const onSubmit = async (data: LegalRepresentative) => {
    try {
      await updateCompany.mutateAsync(data);
      onNext();
    } catch (error) {
      console.error('Error saving representative:', error);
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
        <div className="p-4 bg-muted/50 rounded-lg mb-6">
          <h4 className="font-medium mb-2">Miért szükséges?</h4>
          <p className="text-sm text-muted-foreground">
            A törvényes képviselő adatai szükségesek a szerződéskötéshez és a jogi dokumentumok aláírásához.
            Ez a személy jogosult a cég nevében eljárni.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Name */}
          <FormField
            control={form.control}
            name="representative_name"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Teljes név *
                </FormLabel>
                <FormControl>
                  <Input placeholder="Kovács János" {...field} />
                </FormControl>
                <FormDescription>
                  A törvényes képviselő teljes neve
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Title */}
          <FormField
            control={form.control}
            name="representative_title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Beosztás *
                </FormLabel>
                <FormControl>
                  <Input placeholder="Ügyvezető" {...field} />
                </FormControl>
                <FormDescription>
                  Pl.: ügyvezető, cégvezető, vezérigazgató
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Email */}
          <FormField
            control={form.control}
            name="representative_email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  E-mail cím
                </FormLabel>
                <FormControl>
                  <Input type="email" placeholder="kovacs.janos@ceg.hu" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Opcionális, de ajánlott megadni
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
