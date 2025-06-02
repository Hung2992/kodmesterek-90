
import { Transaction } from '@/types/transaction';
import { formatDate, getTransactionTypeLabel, getTransactionStatusLabel } from './formatters';
import { downloadCSV, generateFileName } from './downloadHelpers';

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
    // Format date using the new formatDate function
    const date = typeof transaction.timestamp === 'string' 
      ? formatDate(new Date(transaction.timestamp))
      : formatDate(transaction.timestamp);
    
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
 * Export transactions to Excel-compatible CSV with encoding for international characters
 */
export const exportTransactionsToExcel = (transactions: Transaction[]): void => {
  // Add UTF-8 BOM to ensure Excel recognizes special characters correctly
  const BOM = '\uFEFF';
  const csvContent = BOM + transactionsToCSV(transactions);
  
  // Generate filename with current date
  const fileName = generateFileName('penzugyi-tranzakciok', 'csv');
  
  // Download the file
  downloadCSV(csvContent, fileName);
};
