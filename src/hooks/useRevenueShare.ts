import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface RevenueShareTier {
  id: string;
  display_name: string;
  description: string | null;
  revenue_share_percentage: number;
  min_monthly_fee: number | null;
  max_users: number | null;
  max_storage_gb: number | null;
  api_access: boolean;
  priority_support: boolean;
  features: string[];
  is_active: boolean;
}

export interface RevenueShareContract {
  id: string;
  user_id: string;
  contract_number: string;
  tier: 'csapat' | 'pro' | 'enterprise';
  tier_display_name: string;
  revenue_share_percentage: number;
  min_monthly_fee: number | null;
  status: 'pending' | 'active' | 'suspended' | 'terminated';
  terms_accepted_at: string | null;
  terms_version: string | null;
  effective_from: string;
  effective_until: string | null;
  // Trial period
  trial_months: number;
  trial_ends_at: string | null;
  // Stripe
  stripe_connect_account_id: string | null;
  stripe_connect_status: 'not_connected' | 'pending' | 'active' | 'restricted';
  created_at: string;
  updated_at: string;
}

export interface RevenueReport {
  id: string;
  contract_id: string;
  user_id: string;
  report_month: string;
  platform_revenue: number;
  platform_transactions_count: number;
  stripe_revenue: number;
  stripe_last_sync: string | null;
  declared_revenue: number | null;
  declared_at: string | null;
  declaration_notes: string | null;
  total_revenue: number;
  calculated_fee: number;
  min_fee_applied: boolean;
  status: 'pending' | 'confirmed' | 'invoiced' | 'paid' | 'disputed';
  confirmed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface RevenueSharePayment {
  id: string;
  report_id: string;
  contract_id: string;
  user_id: string;
  amount: number;
  currency: string;
  payment_method: 'stripe_automatic' | 'stripe_manual' | 'bank_transfer' | 'invoice';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  due_date: string;
  paid_at: string | null;
  failure_reason: string | null;
  created_at: string;
}

interface UseRevenueShareReturn {
  // State
  tiers: RevenueShareTier[];
  contract: RevenueShareContract | null;
  reports: RevenueReport[];
  payments: RevenueSharePayment[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchTiers: () => Promise<void>;
  fetchContract: () => Promise<void>;
  fetchReports: () => Promise<void>;
  fetchPayments: () => Promise<void>;
  createContract: (tierId: string, termsVersion: string) => Promise<RevenueShareContract | null>;
  declareRevenue: (reportId: string, amount: number, notes?: string) => Promise<boolean>;
  refreshAll: () => Promise<void>;
}

export const useRevenueShare = (): UseRevenueShareReturn => {
  const { user } = useAuth();
  const [tiers, setTiers] = useState<RevenueShareTier[]>([]);
  const [contract, setContract] = useState<RevenueShareContract | null>(null);
  const [reports, setReports] = useState<RevenueReport[]>([]);
  const [payments, setPayments] = useState<RevenueSharePayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTiers = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('revenue_share_tiers')
        .select('*')
        .eq('is_active', true)
        .order('min_monthly_fee', { ascending: true, nullsFirst: true });

      if (fetchError) throw fetchError;
      
      setTiers((data || []).map(tier => ({
        ...tier,
        features: Array.isArray(tier.features) ? tier.features : JSON.parse(tier.features as string || '[]')
      })));
    } catch (err: any) {
      console.error('Error fetching tiers:', err);
      setError(err.message);
    }
  }, []);

  const fetchContract = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('revenue_share_contracts')
        .select('*')
        .eq('user_id', user.id)
        .in('status', ['pending', 'active'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (fetchError) throw fetchError;
      setContract(data as RevenueShareContract | null);
    } catch (err: any) {
      console.error('Error fetching contract:', err);
      setError(err.message);
    }
  }, [user?.id]);

  const fetchReports = useCallback(async () => {
    if (!user?.id || !contract?.id) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('revenue_reports')
        .select('*')
        .eq('contract_id', contract.id)
        .order('report_month', { ascending: false })
        .limit(12);

      if (fetchError) throw fetchError;
      setReports((data || []) as RevenueReport[]);
    } catch (err: any) {
      console.error('Error fetching reports:', err);
      setError(err.message);
    }
  }, [user?.id, contract?.id]);

  const fetchPayments = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('revenue_share_payments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(24);

      if (fetchError) throw fetchError;
      setPayments((data || []) as RevenueSharePayment[]);
    } catch (err: any) {
      console.error('Error fetching payments:', err);
      setError(err.message);
    }
  }, [user?.id]);

  const createContract = useCallback(async (
    tierId: string,
    termsVersion: string
  ): Promise<RevenueShareContract | null> => {
    if (!user?.id) return null;

    try {
      setLoading(true);
      setError(null);

      // Get tier details
      const tier = tiers.find(t => t.id === tierId);
      if (!tier) throw new Error('Tier not found');

      const contractData = {
        user_id: user.id,
        tier: tierId,
        tier_display_name: tier.display_name,
        revenue_share_percentage: tier.revenue_share_percentage,
        min_monthly_fee: tier.min_monthly_fee,
        status: 'pending' as const,
        terms_accepted_at: new Date().toISOString(),
        terms_version: termsVersion,
      };

      const { data, error: insertError } = await supabase
        .from('revenue_share_contracts')
        .insert(contractData as any)
        .select()
        .single();

      if (insertError) throw insertError;

      const newContract = data as RevenueShareContract;
      setContract(newContract);
      return newContract;
    } catch (err: any) {
      console.error('Error creating contract:', err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user?.id, tiers]);

  const declareRevenue = useCallback(async (
    reportId: string,
    amount: number,
    notes?: string
  ): Promise<boolean> => {
    if (!user?.id) return false;

    try {
      setError(null);

      const { error: updateError } = await supabase
        .from('revenue_reports')
        .update({
          declared_revenue: amount,
          declared_at: new Date().toISOString(),
          declaration_notes: notes || null,
        })
        .eq('id', reportId)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      await fetchReports();
      return true;
    } catch (err: any) {
      console.error('Error declaring revenue:', err);
      setError(err.message);
      return false;
    }
  }, [user?.id, fetchReports]);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    await fetchTiers();
    await fetchContract();
    
    setLoading(false);
  }, [fetchTiers, fetchContract]);

  // Initial load
  useEffect(() => {
    refreshAll();
  }, [user?.id]);

  // Load reports when contract is available
  useEffect(() => {
    if (contract?.id) {
      fetchReports();
      fetchPayments();
    }
  }, [contract?.id, fetchReports, fetchPayments]);

  return {
    tiers,
    contract,
    reports,
    payments,
    loading,
    error,
    fetchTiers,
    fetchContract,
    fetchReports,
    fetchPayments,
    createContract,
    declareRevenue,
    refreshAll,
  };
};
