
import { Transaction } from '@/types/transaction';
import * as XLSX from 'xlsx';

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
 * Converts transaction data to JSON format
 */
export const transactionsToJSON = (transactions: Transaction[]): string => {
  const formattedTransactions = transactions.map(t => ({
    ...t,
    formattedAmount: formatCurrency(t.amount, t.currency),
    formattedDate: formatDate(t.timestamp),
    typeLabel: getTransactionTypeLabel(t.type),
    statusLabel: getTransactionStatusLabel(t.status),
  }));
  
  return JSON.stringify(formattedTransactions, null, 2);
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
  
  // Formázási beállítások alkalmazása
  // Az oszlopok szélességének beállítása
  const columnWidths = [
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
  worksheet['!cols'] = columnWidths;
  
  // Az adatok formázása
  // Az A1-től kezdve (első oszlop, első sor utáni celláktól) végigmegyünk az adatokon
  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  
  // Dátum formázás az B oszlopban (1-es index)
  for (let row = range.s.r + 1; row <= range.e.r; row++) {
    const cellRef = XLSX.utils.encode_cell({ r: row, c: 1 }); // B oszlop (Dátum)
    const cell = worksheet[cellRef];
    if (cell) {
      cell.z = 'yyyy-mm-dd';
    }
  }
  
  // Összeg formázás az E oszlopban (4-es index)
  for (let row = range.s.r + 1; row <= range.e.r; row++) {
    const cellRef = XLSX.utils.encode_cell({ r: row, c: 4 }); // E oszlop (Összeg)
    const cell = worksheet[cellRef];
    
    // Megkeressük a megfelelő tranzakciót a pénznem azonosításához
    const transaction = transactions[row - 1]; // -1 mert a fejléc az első sor
    if (cell && transaction) {
      // Különböző pénznemekhez különböző formátumok
      switch(transaction.currency) {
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
    }
  }
  
  // Formázott összeg oszlop (F oszlop, 5-ös index) - csak vizuális megjelenítés
  for (let row = range.s.r + 1; row <= range.e.r; row++) {
    const cellRef = XLSX.utils.encode_cell({ r: row, c: 5 }); // F oszlop (Formázott összeg)
    if (worksheet[cellRef]) {
      // Ez már szöveges formátumú, nem kell további formázás
      // De beállíthatjuk, hogy szövegként kezelje
      worksheet[cellRef].t = 's';
    }
  }
  
  // Create workbook and append worksheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Tranzakciók');
  
  // Fejléc stílus beállítása és kiemelése
  const headerStyle = {
    font: { bold: true },
    fill: { fgColor: { rgb: "EBF1DE" } } // Halványzöld háttér
  };
  
  // A fejléc sorainak formázása
  if (range.s.r >= 0) {
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellRef = XLSX.utils.encode_cell({ r: range.s.r, c: col });
      if (!worksheet[cellRef]) continue;
      
      // Nincs beépített stílus API, de ha lenne, így használnánk:
      // Ha a SheetJS-ben lesz ilyen képesség:
      // worksheet[cellRef].s = headerStyle;
    }
  }
  
  // Generate file name with timestamp
  const timestamp = new Date().toISOString().slice(0, 10);
  const fileName = `penzugyi-tranzakciok-${timestamp}.xlsx`;
  
  // Write workbook and trigger download
  XLSX.writeFile(workbook, fileName);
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
 * Generic file download helper
 */
export const downloadFile = (content: string, fileName: string, type: string): void => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url); // Clean up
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
 * Export transactions to JSON file
 */
export const exportTransactionsToJSON = (transactions: Transaction[]): void => {
  const jsonContent = transactionsToJSON(transactions);
  
  // Generate filename with timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const fileName = `penzugyi-tranzakciok-${timestamp}.json`;
  
  downloadFile(jsonContent, fileName, 'application/json');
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
