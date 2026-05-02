import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface IncomeEntry {
  id: string;
  amount: number;
  currency: string;
  source: string;
  category: string;
  description: string | null;
  received_at: string;
  is_recurring: boolean;
  created_at: string;
}

export interface Investment {
  id: string;
  asset_name: string;
  asset_type: string;
  quantity: number;
  buy_price: number;
  current_price: number | null;
  currency: string;
  purchase_date: string;
  sold: boolean;
  sold_price: number | null;
  notes: string | null;
}

export interface StripeOffer {
  id: string;
  name: string;
  description: string | null;
  mode: 'payment' | 'subscription' | 'custom';
  price_amount: number | null;
  currency: string;
  stripe_price_id: string | null;
  active: boolean;
  allow_custom_amount: boolean;
  min_amount: number | null;
  interval: string | null;
  created_at: string;
}

export function usePersonalFinance() {
  const { user } = useAuth();
  const [income, setIncome] = useState<IncomeEntry[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [offers, setOffers] = useState<StripeOffer[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [inc, inv, off] = await Promise.all([
      supabase
        .from('personal_income_entries')
        .select('id, amount, currency, source, category, description, received_at, is_recurring, created_at')
        .eq('user_id', user.id)
        .order('received_at', { ascending: false })
        .limit(500),
      supabase
        .from('personal_investments')
        .select('id, asset_name, asset_type, quantity, buy_price, current_price, currency, purchase_date, sold, sold_price, notes')
        .eq('user_id', user.id)
        .order('purchase_date', { ascending: false })
        .limit(500),
      supabase
        .from('personal_stripe_offers')
        .select('id, name, description, mode, price_amount, currency, stripe_price_id, active, allow_custom_amount, min_amount, interval, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100),
    ]);
    if (inc.data) setIncome(inc.data as IncomeEntry[]);
    if (inv.data) setInvestments(inv.data as Investment[]);
    if (off.data) setOffers(off.data as StripeOffer[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const addIncome = async (entry: Omit<IncomeEntry, 'id' | 'created_at'>) => {
    if (!user) return false;
    const { error } = await supabase.from('personal_income_entries').insert({ ...entry, user_id: user.id });
    if (error) { toast.error(error.message); return false; }
    toast.success('Bevétel rögzítve');
    refresh();
    return true;
  };

  const deleteIncome = async (id: string) => {
    const { error } = await supabase.from('personal_income_entries').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Törölve');
    refresh();
  };

  const addInvestment = async (inv: Omit<Investment, 'id'>) => {
    if (!user) return false;
    const { error } = await supabase.from('personal_investments').insert({ ...inv, user_id: user.id });
    if (error) { toast.error(error.message); return false; }
    toast.success('Befektetés rögzítve');
    refresh();
    return true;
  };

  const updateInvestment = async (id: string, patch: Partial<Investment>) => {
    const { error } = await supabase.from('personal_investments').update(patch).eq('id', id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const deleteInvestment = async (id: string) => {
    const { error } = await supabase.from('personal_investments').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const addOffer = async (offer: Omit<StripeOffer, 'id' | 'created_at'>) => {
    if (!user) return null;
    const { data, error } = await supabase
      .from('personal_stripe_offers')
      .insert({ ...offer, user_id: user.id })
      .select('id')
      .single();
    if (error) { toast.error(error.message); return null; }
    toast.success('Ajánlat létrehozva');
    refresh();
    return data?.id ?? null;
  };

  const toggleOffer = async (id: string, active: boolean) => {
    const { error } = await supabase.from('personal_stripe_offers').update({ active }).eq('id', id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const deleteOffer = async (id: string) => {
    const { error } = await supabase.from('personal_stripe_offers').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  return {
    income, investments, offers, loading,
    addIncome, deleteIncome,
    addInvestment, updateInvestment, deleteInvestment,
    addOffer, toggleOffer, deleteOffer,
    refresh,
  };
}
