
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
 * Generate filename with timestamp
 */
export const generateFileName = (baseName: string, extension: string): string => {
  const timestamp = new Date().toISOString().slice(0, 10);
  return `${baseName}-${timestamp}.${extension}`;
};

/**
 * Generate filename with full timestamp for JSON exports
 */
export const generateFileNameWithTime = (baseName: string, extension: string): string => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `${baseName}-${timestamp}.${extension}`;
};
