import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { z } from 'zod';
import {
  CompanyProfileSchema,
  CompanyProfileInsertSchema,
  BankAccountDbSchema,
  CompanyDocumentDbSchema,
  BankAccountSchema,
  type CompanyProfile,
  type CompanyProfileInsert,
  type BankAccountDb,
  type CompanyDocumentDb,
  type BankAccount,
} from '@/lib/schemas/company';

// =====================================================
// SAFE PARSE HELPER
// =====================================================
function safeParse<T>(schema: z.ZodType<T>, data: unknown, context: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`❌ Validation failed in ${context}:`, result.error);
    throw new Error(`Validation failed in ${context}: ${result.error.message}`);
  }
  return result.data;
}

// =====================================================
// COMPANY PROFILE HOOKS
// =====================================================
export function useCompanyProfile() {
  return useQuery({
    queryKey: ['company-profile'],
    queryFn: async (): Promise<CompanyProfile | null> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('company_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      return safeParse(CompanyProfileSchema, data, 'company-profile');
    },
  });
}

export function useCreateCompanyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Omit<CompanyProfileInsert, 'user_id'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const validInput = safeParse(
        CompanyProfileInsertSchema,
        { ...input, user_id: user.id },
        'create-company-input'
      );

      const { data, error } = await supabase
        .from('company_profiles')
        .insert(validInput as any)
        .select()
        .single();

      if (error) throw error;
      return safeParse(CompanyProfileSchema, data, 'create-company-response');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company-profile'] });
      toast({
        title: 'Cégprofil létrehozva',
        description: 'A cégprofil sikeresen létrehozásra került.',
      });
    },
    onError: (error) => {
      console.error('Create company error:', error);
      toast({
        title: 'Hiba történt',
        description: 'A cégprofil létrehozása sikertelen.',
        variant: 'destructive',
      });
    },
  });
}

export function useUpdateCompanyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Partial<CompanyProfile>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('company_profiles')
        .update(input)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;
      return safeParse(CompanyProfileSchema, data, 'update-company-response');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company-profile'] });
      toast({
        title: 'Cégprofil frissítve',
        description: 'A változtatások mentésre kerültek.',
      });
    },
    onError: (error) => {
      console.error('Update company error:', error);
      toast({
        title: 'Hiba történt',
        description: 'A cégprofil frissítése sikertelen.',
        variant: 'destructive',
      });
    },
  });
}

// =====================================================
// BANK ACCOUNT HOOKS
// =====================================================
export function useCompanyBankAccounts(companyId?: string) {
  return useQuery({
    queryKey: ['company-bank-accounts', companyId],
    queryFn: async (): Promise<BankAccountDb[]> => {
      if (!companyId) return [];

      const { data, error } = await supabase
        .from('company_bank_accounts')
        .select('*')
        .eq('company_id', companyId)
        .order('is_primary', { ascending: false });

      if (error) throw error;
      return safeParse(z.array(BankAccountDbSchema), data || [], 'bank-accounts');
    },
    enabled: !!companyId,
  });
}

export function useCreateBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ companyId, account }: { companyId: string; account: BankAccount }) => {
      const validInput = safeParse(BankAccountSchema, account, 'create-bank-input');

      const { data, error } = await supabase
        .from('company_bank_accounts')
        .insert({
          company_id: companyId,
          ...validInput,
        } as any)
        .select()
        .single();

      if (error) throw error;
      return safeParse(BankAccountDbSchema, data, 'create-bank-response');
    },
    onSuccess: (_, { companyId }) => {
      queryClient.invalidateQueries({ queryKey: ['company-bank-accounts', companyId] });
      toast({
        title: 'Bankszámla hozzáadva',
        description: 'A bankszámla sikeresen rögzítésre került.',
      });
    },
    onError: (error) => {
      console.error('Create bank account error:', error);
      toast({
        title: 'Hiba történt',
        description: 'A bankszámla hozzáadása sikertelen.',
        variant: 'destructive',
      });
    },
  });
}

export function useDeleteBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ accountId, companyId }: { accountId: string; companyId: string }) => {
      const { error } = await supabase
        .from('company_bank_accounts')
        .delete()
        .eq('id', accountId);

      if (error) throw error;
      return { accountId, companyId };
    },
    onSuccess: (_, { companyId }) => {
      queryClient.invalidateQueries({ queryKey: ['company-bank-accounts', companyId] });
      toast({
        title: 'Bankszámla törölve',
        description: 'A bankszámla sikeresen eltávolításra került.',
      });
    },
    onError: (error) => {
      console.error('Delete bank account error:', error);
      toast({
        title: 'Hiba történt',
        description: 'A bankszámla törlése sikertelen.',
        variant: 'destructive',
      });
    },
  });
}

// =====================================================
// COMPANY DOCUMENTS HOOKS
// =====================================================
export function useCompanyDocuments(companyId?: string) {
  return useQuery({
    queryKey: ['company-documents', companyId],
    queryFn: async (): Promise<CompanyDocumentDb[]> => {
      if (!companyId) return [];

      const { data, error } = await supabase
        .from('company_documents')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return safeParse(z.array(CompanyDocumentDbSchema), data || [], 'company-documents');
    },
    enabled: !!companyId,
  });
}

export function useUploadCompanyDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      companyId,
      documentType,
      file,
    }: {
      companyId: string;
      documentType: string;
      file: File;
    }) => {
      // Upload file to storage
      const filePath = `company-documents/${companyId}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('company-documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Create document record
      const { data, error } = await supabase
        .from('company_documents')
        .insert({
          company_id: companyId,
          document_type: documentType,
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          mime_type: file.type,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      return safeParse(CompanyDocumentDbSchema, data, 'upload-document-response');
    },
    onSuccess: (_, { companyId }) => {
      queryClient.invalidateQueries({ queryKey: ['company-documents', companyId] });
      toast({
        title: 'Dokumentum feltöltve',
        description: 'A dokumentum sikeresen feltöltésre került és ellenőrzésre vár.',
      });
    },
    onError: (error) => {
      console.error('Upload document error:', error);
      toast({
        title: 'Hiba történt',
        description: 'A dokumentum feltöltése sikertelen.',
        variant: 'destructive',
      });
    },
  });
}

export function useDeleteCompanyDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ documentId, companyId, filePath }: { documentId: string; companyId: string; filePath: string }) => {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('company-documents')
        .remove([filePath]);

      if (storageError) console.warn('Storage delete warning:', storageError);

      // Delete record
      const { error } = await supabase
        .from('company_documents')
        .delete()
        .eq('id', documentId);

      if (error) throw error;
      return { documentId, companyId };
    },
    onSuccess: (_, { companyId }) => {
      queryClient.invalidateQueries({ queryKey: ['company-documents', companyId] });
      toast({
        title: 'Dokumentum törölve',
        description: 'A dokumentum sikeresen eltávolításra került.',
      });
    },
    onError: (error) => {
      console.error('Delete document error:', error);
      toast({
        title: 'Hiba történt',
        description: 'A dokumentum törlése sikertelen.',
        variant: 'destructive',
      });
    },
  });
}

// =====================================================
// ONBOARDING PROGRESS HOOK
// =====================================================
export function useOnboardingProgress() {
  const { data: company, isLoading } = useCompanyProfile();
  const updateCompany = useUpdateCompanyProfile();

  const advanceStep = async () => {
    if (!company) return;
    const nextStep = Math.min(company.onboarding_step + 1, 5);
    await updateCompany.mutateAsync({ onboarding_step: nextStep });
  };

  const goBackStep = async () => {
    if (!company) return;
    const prevStep = Math.max(company.onboarding_step - 1, 1);
    await updateCompany.mutateAsync({ onboarding_step: prevStep });
  };

  const completeOnboarding = async () => {
    if (!company) return;
    await updateCompany.mutateAsync({
      onboarding_step: 5,
      onboarding_completed: true,
      onboarding_completed_at: new Date().toISOString(),
    });
  };

  return {
    currentStep: company?.onboarding_step ?? 1,
    isCompleted: company?.onboarding_completed ?? false,
    isLoading,
    advanceStep,
    goBackStep,
    completeOnboarding,
    isAdvancing: updateCompany.isPending,
  };
}
