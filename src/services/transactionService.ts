/**
 * TransactionService - DEPRECATED
 * 
 * Ez a mock service elavult. Használd helyette:
 * - useFinancialTransactions() hook (valós Supabase adatok)
 * - useTransactionSummary() hook (számított összesítés)
 * - useCreateTransaction() hook (új tranzakció rögzítése)
 * 
 * Import: import { useFinancialTransactions } from '@/hooks/useFinancialTransactions';
 */

import { supabase } from '@/integrations/supabase/client';

class TransactionService {
  static async getAll(userId?: string) {
    let query = supabase
      .from('financial_transactions')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (userId) {
      query = query.eq('user_id', userId);
    }
    
    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  }

  static async getSummary(userId?: string) {
    const transactions = await this.getAll(userId);
    const completed = transactions.filter((t: any) => t.status === 'completed');
    
    const income = completed
      .filter((t: any) => t.type === 'income')
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);
    
    const expense = completed
      .filter((t: any) => t.type === 'expense')
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    const pending = transactions
      .filter((t: any) => t.status === 'pending')
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    return { income, expense, balance: income - expense, pending };
  }

  static async create(transaction: {
    user_id: string;
    type: string;
    amount: number;
    currency?: string;
    method?: string;
    description: string;
    status?: string;
  }) {
    const { data, error } = await supabase
      .from('financial_transactions')
      .insert(transaction)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export default TransactionService;
