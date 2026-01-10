// NAV Online Számla v3 TypeScript types

export interface CompanyInfo {
  taxNumber: string;
  name: string;
  countryCode?: string;
}

export interface CustomerInfo {
  name: string;
  taxNumber?: string;
  vatStatus: 'DOMESTIC' | 'OTHER' | 'PRIVATE_PERSON';
  countryCode?: string;
}

export interface InvoiceLine {
  lineNumber: number;
  description: string;
  quantity: number;
  unitOfMeasure: string;
  unitPrice: number;
  netAmount: number;
  vatRate: number;
  vatAmount: number;
  grossAmount: number;
}

export interface Invoice {
  invoiceNumber: string;
  issueDate: string; // YYYY-MM-DD
  deliveryDate: string; // YYYY-MM-DD
  paymentDate: string; // YYYY-MM-DD
  paymentMethod: 'TRANSFER' | 'CASH' | 'CARD' | 'VOUCHER' | 'OTHER';
  currency: string;
  supplier: CompanyInfo;
  customer: CustomerInfo;
  lines: InvoiceLine[];
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
}

export interface NavConfig {
  environment: 'sandbox' | 'production';
  technicalUser: string;
  signatureKey: string;
  exchangeKey: string;
  softwareId: string;
  softwareName: string;
  softwareVersion: string;
}

export interface NavSubmitResult {
  success: boolean;
  transactionId?: string;
  errorCode?: string;
  errorMessage?: string;
  rawResponse?: string;
}

export interface NavRequestHeader {
  requestId: string;
  timestamp: string;
  requestVersion: string;
  headerVersion: string;
}
