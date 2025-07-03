
import React from 'react';
import { PdfExportSelector } from './PdfExportSelector';
import { LiveMetricsCard } from './LiveMetricsCard';
import { ExportHistoryTable } from './ExportHistoryTable';

export const PdfExportPanel = () => {
  return (
    <div className="space-y-6">
      <PdfExportSelector />
      <LiveMetricsCard />
      <ExportHistoryTable />
    </div>
  );
};
