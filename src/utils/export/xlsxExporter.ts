
import { Transaction } from '@/types/transaction';
import * as XLSX from 'xlsx';
import { formatDate, getTransactionTypeLabel, getTransactionStatusLabel, formatCurrency } from './formatters';
import { generateFileName } from './downloadHelpers';

/**
 * Apply currency formatting to XLSX cell based on currency type
 */
const applyCurrencyFormat = (cell: any, currency: string): void => {
  if (!cell) return;
  
  switch(currency) {
    case 'USD':
      cell.z = '"$"#,##0.00';
      break;
    case 'EUR':
      cell.z = '"€"#,##0.00';
      break;
    case 'HUF':
    default:
      cell.z = '#,##0" Ft"';
      break;
  }
};

/**
 * Apply date formatting to XLSX cell
 */
const applyDateFormat = (cell: any): void => {
  if (cell) {
    cell.z = 'yyyy-mm-dd';
  }
};

/**
 * Set column widths for better readability
 */
const getColumnWidths = () => [
  { wch: 10 }, // ID
  { wch: 12 }, // Dátum
  { wch: 30 }, // Leírás
  { wch: 12 }, // Típus
  { wch: 12 }, // Összeg
  { wch: 15 }, // Formázott összeg
  { wch: 8 },  // Pénznem
  { wch: 15 }, // Fizetési mód
  { wch: 12 }  // Állapot
];

/**
 * Format worksheet with proper styling and formatting
 */
const formatWorksheet = (worksheet: XLSX.WorkSheet, transactions: Transaction[]): void => {
  // Set column widths
  worksheet['!cols'] = getColumnWidths();
  
  // Get range for formatting
  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  
  // Apply date formatting to column B (index 1)
  for (let row = range.s.r + 1; row <= range.e.r; row++) {
    const cellRef = XLSX.utils.encode_cell({ r: row, c: 1 });
    applyDateFormat(worksheet[cellRef]);
  }
  
  // Apply currency formatting to column E (index 4)
  for (let row = range.s.r + 1; row <= range.e.r; row++) {
    const cellRef = XLSX.utils.encode_cell({ r: row, c: 4 });
    const transaction = transactions[row - 1]; // -1 because header is first row
    
    if (transaction) {
      applyCurrencyFormat(worksheet[cellRef], transaction.currency);
    }
  }
  
  // Set formatted amount column (F, index 5) as text
  for (let row = range.s.r + 1; row <= range.e.r; row++) {
    const cellRef = XLSX.utils.encode_cell({ r: row, c: 5 });
    if (worksheet[cellRef]) {
      worksheet[cellRef].t = 's'; // Set as string/text
    }
  }
};

/**
 * Exports transaction data to XLSX format using SheetJS
 */
export const exportTransactionsToXLSX = (transactions: Transaction[]): void => {
  // Prepare data for Excel - format values for better readability
  const formattedData = transactions.map(transaction => {
    const date = typeof transaction.timestamp === 'string' 
      ? new Date(transaction.timestamp) 
      : transaction.timestamp;
    
    return {
      ID: transaction.id,
      Dátum: formatDate(date),
      Leírás: transaction.description,
      Típus: getTransactionTypeLabel(transaction.type),
      Összeg: transaction.amount,
      "Formázott összeg": formatCurrency(transaction.amount, transaction.currency),
      Pénznem: transaction.currency,
      "Fizetési mód": transaction.method,
      Állapot: getTransactionStatusLabel(transaction.status),
    };
  });
  
  // Create worksheet from data
  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  
  // Apply formatting
  formatWorksheet(worksheet, transactions);
  
  // Create workbook and append worksheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Tranzakciók');
  
  // Generate file name and trigger download
  const fileName = generateFileName('penzugyi-tranzakciok', 'xlsx');
  XLSX.writeFile(workbook, fileName);
};
