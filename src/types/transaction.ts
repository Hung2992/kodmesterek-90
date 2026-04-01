
export type TransactionType = 'income' | 'expense' | 'withdrawal' | 'deposit' | 'pending';
export type TransactionMethod = 'bank_transfer' | 'stripe' | 'paypal' | 'cash' | 'other';
export type TransactionStatus = 'pending' | 'completed' | 'failed';
export type TransactionCurrency = 'HUF' | 'EUR' | 'USD';

export interface Transaction {
  id: string;
  user_id?: string;
  type: TransactionType;
  amount: number;
  currency: TransactionCurrency | string;
  method: TransactionMethod | string;
  description: string;
  status: TransactionStatus;
  timestamp: string | Date;
  /** DB alias for timestamp */
  created_at?: string;
  reference_id?: string | null;
  metadata?: Record<string, unknown> | null;
}
