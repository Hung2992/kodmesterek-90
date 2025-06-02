
import { Transaction } from '@/types/transaction';

/**
 * Formats a currency amount with the appropriate symbol and localization
 */
export const formatCurrency = (amount: number, currency: string, locale: string = 'hu-HU'): string => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  } catch (error) {
    // Fallback for unsupported currencies
    switch (currency) {
      case 'USD':
        return `$${amount.toLocaleString()}`;
      case 'EUR':
        return `€${amount.toLocaleString()}`;
      case 'HUF':
      default:
        return `${amount.toLocaleString()} Ft`;
    }
  }
};

/**
 * Formats a date with localization options
 */
export const formatDate = (date: Date | string, locale: string = 'hu-HU', options?: Intl.DateTimeFormatOptions): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const defaultOptions: Intl.DateTimeFormatOptions = options || { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit' 
  };
  
  try {
    return new Intl.DateTimeFormat(locale, defaultOptions).format(dateObj);
  } catch (error) {
    // Fallback if date formatting fails
    return dateObj.toLocaleDateString(locale);
  }
};

/**
 * Helper function to get localized transaction type
 */
export const getTransactionTypeLabel = (type: string): string => {
  switch (type) {
    case 'income': return 'Bevétel';
    case 'expense': return 'Kiadás';
    case 'withdrawal': return 'Kivét';
    case 'deposit': return 'Befizetés';
    default: return type;
  }
};

/**
 * Helper function to get localized transaction status
 */
export const getTransactionStatusLabel = (status: string): string => {
  switch (status) {
    case 'pending': return 'Folyamatban';
    case 'completed': return 'Teljesítve';
    case 'failed': return 'Sikertelen';
    default: return status;
  }
};

/**
 * Formats transaction data for display purposes
 */
export const formatTransactionForExport = (transaction: Transaction) => {
  const date = typeof transaction.timestamp === 'string' 
    ? new Date(transaction.timestamp) 
    : transaction.timestamp;
    
  return {
    id: transaction.id,
    formattedDate: formatDate(date),
    description: transaction.description,
    typeLabel: getTransactionTypeLabel(transaction.type),
    amount: transaction.amount,
    formattedAmount: formatCurrency(transaction.amount, transaction.currency),
    currency: transaction.currency,
    method: transaction.method,
    statusLabel: getTransactionStatusLabel(transaction.status),
  };
};
