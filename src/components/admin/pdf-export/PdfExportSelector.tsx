
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, FileText, Eye, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMetrics } from '@/hooks/useMetrics';

type PdfType = 'investor' | 'technical' | 'enterprise';

const getPdfTypeLabel = (type: PdfType): string => {
  switch (type) {
    case 'investor': return 'Befektetői Prezentáció';
    case 'technical': return 'Technikai Dokumentáció';
    case 'enterprise': return 'Vállalati Ajánlat';
    default: return type;
  }
};

export const PdfExportSelector = () => {
  const [pdfType, setPdfType] = useState<PdfType>('investor');
  const [generating, setGenerating] = useState(false);
  const { toast } = useToast();
  const { createSnapshot, isLive } = useMetrics({ 
    refetchInterval: 5 * 60 * 1000 
  });

  const handleExport = async () => {
    setGenerating(true);
    
    try {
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

  return (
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
  );
};
