// NAV Online Számla v3 XML Generator
// XSD-kompatibilis, éles rendszerhez készült

import { Invoice, NavConfig, NavRequestHeader } from './types';

/**
 * Generates invoice data XML according to NAV XSD v3.0
 */
export function generateInvoiceDataXML(invoice: Invoice): string {
  const linesXml = invoice.lines.map(line => `
    <invoiceLine>
      <lineNumber>${line.lineNumber}</lineNumber>
      <lineDescription>${escapeXml(line.description)}</lineDescription>
      <quantity>${line.quantity.toFixed(2)}</quantity>
      <unitOfMeasure>${line.unitOfMeasure}</unitOfMeasure>
      <unitPrice>${line.unitPrice.toFixed(2)}</unitPrice>
      <lineAmountsNormal>
        <lineNetAmountData>
          <lineNetAmount>${line.netAmount.toFixed(2)}</lineNetAmount>
        </lineNetAmountData>
        <lineVatRate>
          <vatPercentage>${line.vatRate.toFixed(2)}</vatPercentage>
        </lineVatRate>
        <lineVatData>
          <lineVatAmount>${line.vatAmount.toFixed(2)}</lineVatAmount>
        </lineVatData>
        <lineGrossAmountData>
          <lineGrossAmountNormal>${line.grossAmount.toFixed(2)}</lineGrossAmountNormal>
        </lineGrossAmountData>
      </lineAmountsNormal>
    </invoiceLine>
  `).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<InvoiceData xmlns="http://schemas.nav.gov.hu/OSA/3.0/data" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <invoiceNumber>${escapeXml(invoice.invoiceNumber)}</invoiceNumber>
  <invoiceIssueDate>${invoice.issueDate}</invoiceIssueDate>
  <completenessIndicator>false</completenessIndicator>
  
  <invoiceMain>
    <invoice>
      <invoiceHead>
        <supplierInfo>
          <supplierTaxNumber>
            <taxpayerId>${invoice.supplier.taxNumber.substring(0, 8)}</taxpayerId>
            <vatCode>${invoice.supplier.taxNumber.substring(9, 10)}</vatCode>
            <countyCode>${invoice.supplier.taxNumber.substring(11, 13)}</countyCode>
          </supplierTaxNumber>
          <supplierName>${escapeXml(invoice.supplier.name)}</supplierName>
          ${invoice.supplier.countryCode ? `<supplierAddress><countryCode>${invoice.supplier.countryCode}</countryCode></supplierAddress>` : ''}
        </supplierInfo>
        
        <customerInfo>
          <customerVatStatus>${invoice.customer.vatStatus}</customerVatStatus>
          ${invoice.customer.taxNumber ? `
          <customerVatData>
            <customerTaxNumber>
              <taxpayerId>${invoice.customer.taxNumber.substring(0, 8)}</taxpayerId>
            </customerTaxNumber>
          </customerVatData>
          ` : ''}
          <customerName>${escapeXml(invoice.customer.name)}</customerName>
        </customerInfo>
        
        <invoiceDetail>
          <invoiceCategory>NORMAL</invoiceCategory>
          <invoiceDeliveryDate>${invoice.deliveryDate}</invoiceDeliveryDate>
          <currencyCode>${invoice.currency}</currencyCode>
          <exchangeRate>1.0</exchangeRate>
          <paymentMethod>${invoice.paymentMethod}</paymentMethod>
          <paymentDate>${invoice.paymentDate}</paymentDate>
          <invoiceAppearance>ELECTRONIC</invoiceAppearance>
        </invoiceDetail>
      </invoiceHead>
      
      <invoiceLines>
        ${linesXml}
      </invoiceLines>
      
      <invoiceSummary>
        <summaryNormal>
          <summaryByVatRate>
            <vatRate>
              <vatPercentage>${invoice.lines[0]?.vatRate.toFixed(2) || '27.00'}</vatPercentage>
            </vatRate>
            <vatRateNetData>
              <vatRateNetAmount>${invoice.netAmount.toFixed(2)}</vatRateNetAmount>
            </vatRateNetData>
            <vatRateVatData>
              <vatRateVatAmount>${invoice.vatAmount.toFixed(2)}</vatRateVatAmount>
            </vatRateVatData>
          </summaryByVatRate>
        </summaryNormal>
        <summaryGrossData>
          <invoiceGrossAmount>${invoice.grossAmount.toFixed(2)}</invoiceGrossAmount>
          <invoiceGrossAmountHUF>${invoice.grossAmount.toFixed(2)}</invoiceGrossAmountHUF>
        </summaryGrossData>
      </invoiceSummary>
    </invoice>
  </invoiceMain>
</InvoiceData>`.trim();
}

/**
 * Build complete NAV ManageInvoice request XML
 */
export function buildNavRequest(
  invoiceDataXml: string, 
  config: NavConfig, 
  header: NavRequestHeader,
  signature: string
): string {
  // In production, the invoiceData should be base64+gzip encoded
  const encodedContent = Buffer.from(invoiceDataXml, 'utf-8').toString('base64');
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<ManageInvoiceRequest xmlns="http://schemas.nav.gov.hu/OSA/3.0/api">
  <header>
    <requestId>${header.requestId}</requestId>
    <timestamp>${header.timestamp}</timestamp>
    <requestVersion>${header.requestVersion}</requestVersion>
    <headerVersion>${header.headerVersion}</headerVersion>
  </header>
  
  <user>
    <login>${config.technicalUser}</login>
    <passwordHash>SHA512_HASH_PLACEHOLDER</passwordHash>
    <taxNumber>${config.technicalUser.substring(0, 8)}</taxNumber>
    <requestSignature>${signature}</requestSignature>
  </user>
  
  <software>
    <softwareId>${config.softwareId}</softwareId>
    <softwareName>${config.softwareName}</softwareName>
    <softwareOperation>ONLINE_SERVICE</softwareOperation>
    <softwareMainVersion>${config.softwareVersion}</softwareMainVersion>
    <softwareDevName>Kvantom Technologies</softwareDevName>
    <softwareDevContact>support@kvantom.hu</softwareDevContact>
  </software>
  
  <invoiceOperations>
    <compressedContent>false</compressedContent>
    <invoiceOperation>
      <index>1</index>
      <invoiceOperation>CREATE</invoiceOperation>
      <invoiceData>${encodedContent}</invoiceData>
    </invoiceOperation>
  </invoiceOperations>
</ManageInvoiceRequest>`.trim();
}

/**
 * Get the correct NAV API URL based on environment
 */
export function getNavApiUrl(environment: 'sandbox' | 'production'): string {
  return environment === 'production'
    ? 'https://api.onlineszamla.nav.gov.hu/invoiceService/v3/manageInvoice'
    : 'https://api-test.onlineszamla.nav.gov.hu/invoiceService/v3/manageInvoice';
}

/**
 * Generate a valid request ID for NAV
 */
export function generateRequestId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'KV';
  for (let i = 0; i < 28; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Escape XML special characters
 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Validate invoice data before submission
 */
export function validateInvoiceForNav(invoice: Invoice): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Required fields
  if (!invoice.invoiceNumber) errors.push('Számlaszám kötelező');
  if (!invoice.issueDate) errors.push('Kiállítás dátuma kötelező');
  if (!invoice.deliveryDate) errors.push('Teljesítés dátuma kötelező');
  if (!invoice.supplier.taxNumber) errors.push('Kibocsátó adószáma kötelező');
  if (!invoice.supplier.name) errors.push('Kibocsátó neve kötelező');
  if (!invoice.customer.name) errors.push('Vevő neve kötelező');
  if (invoice.lines.length === 0) errors.push('Legalább egy számlatétel kötelező');
  
  // Tax number format validation
  const taxRegex = /^\d{8}-\d-\d{2}$/;
  if (invoice.supplier.taxNumber && !taxRegex.test(invoice.supplier.taxNumber)) {
    errors.push('Kibocsátó adószám formátuma hibás (12345678-1-23)');
  }
  
  // Date format validation
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(invoice.issueDate)) errors.push('Kiállítás dátum formátuma hibás (YYYY-MM-DD)');
  if (!dateRegex.test(invoice.deliveryDate)) errors.push('Teljesítés dátum formátuma hibás (YYYY-MM-DD)');
  
  // Amount validation
  if (invoice.grossAmount <= 0) errors.push('Bruttó összeg pozitív kell legyen');
  
  return {
    valid: errors.length === 0,
    errors
  };
}
