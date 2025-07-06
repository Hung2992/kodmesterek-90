import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Plus, Zap } from "lucide-react";
import { LicenseFormInput, createLicense } from '@/lib/license/admin';
import { useToast } from '@/hooks/use-toast';

const licenseFormSchema = z.object({
  owner: z.string().email('Érvényes email címet adj meg'),
  durationMonths: z.number().min(1, 'Minimum 1 hónap').max(60, 'Maximum 5 év'),
  level: z.enum(['basic', 'pro', 'enterprise'], {
    required_error: 'Válassz jogosultság szintet'
  })
});

type LicenseFormData = z.infer<typeof licenseFormSchema>;

interface LicenseFormProps {
  onLicenseCreated: () => void;
}

export const LicenseForm: React.FC<LicenseFormProps> = ({ onLicenseCreated }) => {
  const { toast } = useToast();
  const [isCreating, setIsCreating] = React.useState(false);

  const form = useForm<LicenseFormData>({
    resolver: zodResolver(licenseFormSchema),
    defaultValues: {
      owner: '',
      durationMonths: 12,
      level: 'pro' as const
    }
  });

  const onSubmit = async (data: LicenseFormData) => {
    setIsCreating(true);
    try {
      // Explicit type conversion to ensure compatibility
      const licenseInput: LicenseFormInput = {
        owner: data.owner,
        durationMonths: data.durationMonths,
        level: data.level
      };

      const newLicense = await createLicense(licenseInput);
      
      toast({
        title: "Licenc sikeresen létrehozva! 🎉",
        description: `${data.owner} részére ${data.level.toUpperCase()} licenc generálva.`,
      });

      form.reset();
      onLicenseCreated();
      
      console.log('✅ License created successfully:', {
        owner: newLicense.owner,
        level: data.level,
        expires: newLicense.expiresAt
      });
      
    } catch (error) {
      toast({
        title: "Hiba történt",
        description: "Nem sikerült a licenc létrehozása. Próbáld újra!",
        variant: "destructive"
      });
      console.error('❌ License creation failed:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const durationOptions = [
    { value: 1, label: '1 hónap' },
    { value: 3, label: '3 hónap' },
    { value: 6, label: '6 hónap' },
    { value: 12, label: '1 év' },
    { value: 24, label: '2 év' },
    { value: 36, label: '3 év' }
  ];

  const levelOptions = [
    { value: 'basic', label: 'Basic - Alapvető funkciók', color: 'text-blue-600' },
    { value: 'pro', label: 'Pro - Speciális funkciók', color: 'text-purple-600' },
    { value: 'enterprise', label: 'Enterprise - Teljes hozzáférés', color: 'text-gold-600' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-blue-600" />
          Új licenc létrehozása
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="owner"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tulajdonos email címe</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="pelda@email.com" 
                      {...field}
                      disabled={isCreating}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="durationMonths"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Érvényességi időtartam</FormLabel>
                  <Select 
                    onValueChange={(value) => field.onChange(parseInt(value))}
                    defaultValue={field.value.toString()}
                    disabled={isCreating}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Válassz időtartamot" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {durationOptions.map(option => (
                        <SelectItem key={option.value} value={option.value.toString()}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="level"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jogosultság szint</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                    disabled={isCreating}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Válassz szintet" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {levelOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          <span className={option.color}>
                            {option.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2 pt-4">
              <Button 
                type="submit" 
                disabled={isCreating}
                className="flex-1"
              >
                {isCreating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Generálás...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Licenc generálása
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
