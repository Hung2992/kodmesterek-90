
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Eye, Clock } from 'lucide-react';
import { StatusBadge, getStatusIcon } from './StatusBadge';

type PdfType = 'investor' | 'technical' | 'enterprise';

interface ExportItem {
  id: number;
  type: PdfType;
  timestamp: string;
  status: 'completed' | 'generating' | 'failed';
  url: string | null;
  size: string | null;
}

const getPdfTypeLabel = (type: PdfType): string => {
  switch (type) {
    case 'investor': return 'Befektetői Prezentáció';
    case 'technical': return 'Technikai Dokumentáció';
    case 'enterprise': return 'Vállalati Ajánlat';
    default: return type;
  }
};

// Mock export history data
const mockExports: ExportItem[] = [
  {
    id: 1,
    type: 'investor',
    timestamp: new Date().toISOString(),
    status: 'completed',
    url: '/api/download/investor-deck-2024.pdf',
    size: '2.4 MB'
  },
  {
    id: 2,
    type: 'technical',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    status: 'completed', 
    url: '/api/download/technical-spec-2024.pdf',
    size: '1.8 MB'
  },
  {
    id: 3,
    type: 'enterprise',
    timestamp: new Date(Date.now() - 172800000).toISOString(),
    status: 'generating',
    url: null,
    size: null
  }
];

interface ExportHistoryTableProps {
  isLoading?: boolean;
}

export const ExportHistoryTable = ({ isLoading = false }: ExportHistoryTableProps) => {
  const handlePreview = (type: PdfType) => {
    console.log(`👁️ Preview requested for: ${type}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          📥 Export Történet
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">
            <Clock className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
            <p className="text-muted-foreground">Export lista betöltése...</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Típus</TableHead>
                <TableHead>Dátum</TableHead>
                <TableHead>Állapot</TableHead>
                <TableHead>Méret</TableHead>
                <TableHead>Műveletek</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockExports.map((exportItem) => (
                <TableRow key={exportItem.id}>
                  <TableCell className="font-medium">
                    {getPdfTypeLabel(exportItem.type)}
                  </TableCell>
                  <TableCell>
                    {new Date(exportItem.timestamp).toLocaleString('hu-HU')}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(exportItem.status)}
                      <StatusBadge status={exportItem.status} />
                    </div>
                  </TableCell>
                  <TableCell>
                    {exportItem.size || '—'}
                  </TableCell>
                  <TableCell>
                    {exportItem.url ? (
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          asChild
                        >
                          <a href={exportItem.url} download target="_blank" rel="noopener noreferrer">
                            <Download className="w-4 h-4 mr-1" />
                            Letöltés
                          </a>
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => handlePreview(exportItem.type)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Nézet
                        </Button>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">Generálás folyamatban...</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};
