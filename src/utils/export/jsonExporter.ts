
import { Transaction } from '@/types/transaction';
import { formatTransactionForExport } from './formatters';
import { downloadFile, generateFileNameWithTime } from './downloadHelpers';

/**
 * Converts transaction data to JSON format
 */
export const transactionsToJSON = (transactions: Transaction[]): string => {
  const formattedTransactions = transactions.map(formatTransactionForExport);
  return JSON.stringify(formattedTransactions, null, 2);
};

/**
 * Export transactions to JSON file
 */
export const exportTransactionsToJSON = (transactions: Transaction[]): void => {
  const jsonContent = transactionsToJSON(transactions);
  
  // Generate filename with timestamp
  const fileName = generateFileNameWithTime('penzugyi-tranzakciok', 'json');
  
  downloadFile(jsonContent, fileName, 'application/json');
};
