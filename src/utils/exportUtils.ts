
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
 * Converts transaction data to CSV format
 */
export const transactionsToCSV = (transactions: Transaction[]): string => {
  // Define CSV header
  const header = [
    'ID',
    'Dátum',
    'Leírás',
    'Típus', 
    'Összeg',
    'Pénznem',
    'Fizetési mód',
    'Állapot'
  ].join(',');
  
  // Format transaction data for CSV 
  const csvRows = transactions.map(transaction => {
    // Format date if it's a string or Date object
    const date = typeof transaction.timestamp === 'string' ? 
      transaction.timestamp.split('T')[0] : 
      transaction.timestamp.toISOString().split('T')[0];
    
    // Get localized type and status
    const type = getTransactionTypeLabel(transaction.type);
    const status = getTransactionStatusLabel(transaction.status);
    
    // Create CSV row with escaped values to handle commas in text
    return [
      transaction.id,
      date,
      `"${transaction.description}"`, // Escape description with quotes
      type,
      transaction.amount,
      transaction.currency,
      transaction.method,
      status
    ].join(',');
  });
  
  // Combine header and data rows
  return [header, ...csvRows].join('\n');
};

/**
 * Trigger download of CSV data
 */
export const downloadCSV = (csvContent: string, fileName: string): void => {
  // Create blob with CSV content
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  // Create download link and trigger it
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Export transactions to Excel-compatible CSV with encoding for international characters
 */
export const exportTransactionsToExcel = (transactions: Transaction[]): void => {
  // Add UTF-8 BOM to ensure Excel recognizes special characters correctly
  const BOM = '\uFEFF';
  const csvContent = BOM + transactionsToCSV(transactions);
  
  // Generate filename with current date
  const date = new Date().toISOString().slice(0, 10);
  const fileName = `penzugyi-tranzakciok-${date}.csv`;
  
  // Download the file
  downloadCSV(csvContent, fileName);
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
