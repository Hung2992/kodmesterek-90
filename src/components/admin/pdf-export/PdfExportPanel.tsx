
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, FileText, Eye, AlertCircle, CheckCircle, Clock, Wifi, WifiOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMetrics } from '@/hooks/useMetrics';

// Mock export history data
const mockExports = [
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

type PdfType = 'investor' | 'technical' | 'enterprise';

const getPdfTypeLabel = (type: PdfType): string => {
  switch (type) {
    case 'investor': return 'Befektetői Prezentáció';
    case 'technical': return 'Technikai Dokumentáció';
    case 'enterprise': return 'Vállalati Ajánlat';
    default: return type;
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
    case 'generating': return <Clock className="w-4 h-4 text-orange-500 animate-spin" />;
    case 'failed': return <AlertCircle className="w-4 h-4 text-red-500" />;
    default: return <AlertCircle className="w-4 h-4 text-gray-400" />;
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'completed': return <Badge variant="default" className="bg-green-100 text-green-800">Kész</Badge>;
    case 'generating': return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Generálás</Badge>;
    case 'failed': return <Badge variant="destructive">Hiba</Badge>;
    default: return <Badge variant="outline">Ismeretlen</Badge>;
  }
};

export const PdfExportPanel = () => {
  const [pdfType, setPdfType] = useState<PdfType>('investor');
  const [generating, setGenerating] = useState(false);
  const [exportsLoading] = useState(false);
  const { toast } = useToast();
  
  // Use live metrics hook
  const { 
    metrics, 
    isLoading: metricsLoading, 
    isError: metricsError, 
    isLive,
    forceRefreshMetrics,
    createSnapshot 
  } = useMetrics({ 
    refetchInterval: 5 * 60 * 1000 // 5 minutes
  });

  const handleExport = async () => {
    setGenerating(true);
    
    try {
      // Create a fresh snapshot of metrics for PDF generation
      const snapshotMetrics = await createSnapshot();
      
      console.log(`🚀 PDF Export triggered: ${pdfType}`, {
        type: pdfType,
        metricsSnapshot: snapshotMetrics,
        isLiveData: isLive
      });
      
      // Simulate PDF generation process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "PDF generálás elindítva",
        description: `${getPdfTypeLabel(pdfType)} generálása folyamatban...`,
      });
      
    } catch (error) {
      toast({
        title: "Hiba történt",
        description: "A PDF generálás során hiba lépett fel.",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handlePreview = (type: PdfType) => {
    console.log(`👁️ Preview requested for: ${type}`);
    toast({
      title: "Előnézet",
      description: `${getPdfTypeLabel(type)} előnézetének betöltése...`,
    });
  };

  const handleRefreshMetrics = async () => {
    await forceRefreshMetrics();
  };

  return (
    <div className="space-y-6">
      {/* PDF Generation Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            📄 PDF Export – Élő Metrikákkal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <Select value={pdfType} onValueChange={(value: PdfType) => setPdfType(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Válassz PDF típust" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="investor">📊 Befektetői Prezentáció</SelectItem>
                  <SelectItem value="technical">⚙️ Technikai Dokumentáció</SelectItem>
                  <SelectItem value="enterprise">🏢 Vállalati Ajánlat</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={() => handlePreview(pdfType)}
              variant="outline"
              disabled={generating}
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Előnézet
            </Button>
            <Button 
              onClick={handleExport}
              disabled={generating}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
            >
              {generating ? (
                <Clock className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {generating ? 'Generálás...' : 'PDF Generálása'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Live Metrics Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            📊 Élő Üzleti Metrikák
            <div className="flex items-center gap-2">
              {isLive ? (
                <>
                  <Wifi className="w-4 h-4 text-green-500" />
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    LIVE
                  </Badge>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-orange-500" />
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                    FALLBACK
                  </Badge>
                </>
              )}
            </div>
          </CardTitle>
          <Button 
            onClick={handleRefreshMetrics}
            variant="outline" 
            size="sm"
            disabled={metricsLoading}
            className="flex items-center gap-2"
          >
            {metricsLoading ? (
              <Clock className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Frissítés
          </Button>
        </CardHeader>
        <CardContent>
          {metricsLoading ? (
            <div className="text-center py-8">
              <Clock className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
              <p className="text-muted-foreground">Metrikák betöltése...</p>
            </div>
          ) : metricsError ? (
            <div className="text-center py-8">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-500" />
              <p className="text-muted-foreground mb-4">Hiba a metrikák betöltésében</p>
              <Button onClick={handleRefreshMetrics} variant="outline" size="sm">
                Újrapróbálás
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Object.entries(metrics)
                .filter(([key]) => !key.startsWith('_')) // Filter out internal fields
                .map(([key, value]) => (
                <div key={key} className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                  <div className="text-xs font-bold uppercase text-gray-600 mb-1">
                    {key.replace(/_/g, ' ')}
                  </div>
                  <div className="text-lg font-bold text-blue-700">
                    {String(value)}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Data source indicator */}
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              {isLive ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              Adatforrás: {isLive ? 'Élő API' : 'Fallback'}
            </div>
            {metrics._warning && (
              <div className="flex items-center gap-1 text-orange-600">
                <AlertCircle className="w-3 h-3" />
                {metrics._warning}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Export History Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📥 Export Történet
          </CardTitle>
        </CardHeader>
        <CardContent>
          {exportsLoading ? (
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
                      {getPdfTypeLabel(exportItem.type as PdfType)}
                    </TableCell>
                    <TableCell>
                      {new Date(exportItem.timestamp).toLocaleString('hu-HU')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(exportItem.status)}
                        {getStatusBadge(exportItem.status)}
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
                            onClick={() => handlePreview(exportItem.type as PdfType)}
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
    </div>
  );
};
