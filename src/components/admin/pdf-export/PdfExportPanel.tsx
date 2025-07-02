
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, FileText, Eye, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Mock data for demonstration - in real app these would come from API hooks
const mockMetrics = {
  current_valuation: "$18.4M",
  user_growth_rate: "14.2% MoM", 
  active_users: "8,450",
  burn_rate: "$42,000/month",
  runway: "11.2 months",
  arr: "$1.66M",
  customer_satisfaction: "94.2%",
  churn_rate: "2.1%",
  ltv_cac_ratio: "4.7x",
  gross_margin: "87.3%"
};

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
  const [metricsLoading] = useState(false);
  const [exportsLoading] = useState(false);
  const { toast } = useToast();

  const handleExport = async () => {
    setGenerating(true);
    
    try {
      // Simulate API call to generate PDF
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "PDF generálás elindítva",
        description: `${getPdfTypeLabel(pdfType)} generálása folyamatban...`,
      });
      
      // In real implementation, this would call the actual API
      console.log(`🚀 PDF Export triggered: ${pdfType}`);
      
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
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📊 Élő Üzleti Metrikák
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              LIVE
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {metricsLoading ? (
            <div className="text-center py-8">
              <Clock className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
              <p className="text-muted-foreground">Metrikák betöltése...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Object.entries(mockMetrics).map(([key, value]) => (
                <div key={key} className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                  <div className="text-xs font-bold uppercase text-gray-600 mb-1">
                    {key.replace(/_/g, ' ')}
                  </div>
                  <div className="text-lg font-bold text-blue-700">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          )}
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
