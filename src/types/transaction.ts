
export type TransactionType = 'income' | 'expense' | 'withdrawal' | 'deposit' | 'pending';
export type TransactionMethod = 'bank_transfer' | 'stripe' | 'paypal' | 'cash' | 'other';
export type TransactionStatus = 'pending' | 'completed' | 'failed';
export type TransactionCurrency = 'HUF' | 'EUR' | 'USD';

export interface Transaction {
  id: string;
  userId?: string;
  type: TransactionType;
  amount: number;
  currency: TransactionCurrency;
  method: TransactionMethod;
  description: string;
  status: TransactionStatus;
  timestamp: string | Date;
}
