import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

/**
 * Hook to set a bank account as primary.
 * This properly handles the unique constraint by:
 * 1. Setting all other accounts for this company to is_primary = false
 * 2. Setting the target account to is_primary = true
 */
export function useSetPrimaryBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ accountId, companyId }: { accountId: string; companyId: string }) => {
      // Step 1: Set all accounts for this company to non-primary
      const { error: resetError } = await supabase
        .from('company_bank_accounts')
        .update({ is_primary: false })
        .eq('company_id', companyId);

      if (resetError) throw resetError;

      // Step 2: Set the target account as primary
      const { data, error } = await supabase
        .from('company_bank_accounts')
        .update({ is_primary: true })
        .eq('id', accountId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { companyId }) => {
      queryClient.invalidateQueries({ queryKey: ['company-bank-accounts', companyId] });
      toast({
        title: 'Elsődleges számla beállítva',
        description: 'A kiválasztott bankszámla mostantól az elsődleges.',
      });
    },
    onError: (error) => {
      console.error('Set primary bank account error:', error);
      toast({
        title: 'Hiba történt',
        description: 'Az elsődleges számla beállítása sikertelen.',
        variant: 'destructive',
      });
    },
  });
}
