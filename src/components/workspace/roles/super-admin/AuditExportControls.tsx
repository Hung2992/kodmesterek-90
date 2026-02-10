import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Download, FileText, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { downloadFile, generateFileNameWithTime } from '@/utils/export/downloadHelpers';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';

interface AuditExportControlsProps {
  companyId?: string;
  companyName?: string;
}

interface AuditEventRow {
  id: string;
  company_id: string;
  event_type: string;
  actor_display_name: string | null;
  actor_role: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

const EVENT_LABELS: Record<string, string> = {
  verification_granted: 'Hitelesítés megadva',
  verification_revoked: 'Hitelesítés visszavonva',
  profile_updated: 'Profil frissítve',
  document_uploaded: 'Dokumentum feltöltve',
  document_verified: 'Dokumentum ellenőrizve',
  document_rejected: 'Dokumentum elutasítva',
  bank_account_added: 'Bankszámla hozzáadva',
  bank_account_verified: 'Bankszámla ellenőrizve',
  onboarding_started: 'Onboarding elindítva',
  onboarding_completed: 'Onboarding befejezve',
};

export function AuditExportControls({ companyId, companyName }: AuditExportControlsProps) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [exporting, setExporting] = useState<'csv' | 'json' | null>(null);

  const fetchEvents = async (): Promise<AuditEventRow[]> => {
    let query = supabase
      .from('company_audit_events')
      .select('*')
      .order('created_at', { ascending: false });

    if (companyId) {
      query = query.eq('company_id', companyId);
    }
    if (dateFrom) {
      query = query.gte('created_at', new Date(dateFrom).toISOString());
    }
    if (dateTo) {
      const endDate = new Date(dateTo);
      endDate.setDate(endDate.getDate() + 1);
      query = query.lt('created_at', endDate.toISOString());
    }

    const { data, error } = await query.limit(1000);
    if (error) throw error;
    return (data || []) as AuditEventRow[];
  };

  const exportCSV = async () => {
    setExporting('csv');
    try {
      const events = await fetchEvents();
      if (!events.length) {
        toast({ title: 'Nincs adat', description: 'A megadott szűrőkkel nincs exportálható esemény.' });
        return;
      }

      const BOM = '\uFEFF';
      const header = ['Dátum', 'Esemény', 'Végrehajtó', 'Szerep', 'Régi értékek', 'Új értékek', 'Metadata'].join(';');
      const rows = events.map(e => [
        format(new Date(e.created_at), 'yyyy-MM-dd HH:mm:ss', { locale: hu }),
        EVENT_LABELS[e.event_type] || e.event_type,
        e.actor_display_name || '-',
        e.actor_role || '-',
        e.old_values ? JSON.stringify(e.old_values) : '-',
        e.new_values ? JSON.stringify(e.new_values) : '-',
        e.metadata ? JSON.stringify(e.metadata) : '-',
      ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'));

      const csv = BOM + [header, ...rows].join('\n');
      const baseName = companyName ? `audit-${companyName.replace(/\s+/g, '-')}` : 'audit-export';
      downloadFile(csv, generateFileNameWithTime(baseName, 'csv'), 'text/csv;charset=utf-8;');
      toast({ title: 'Export sikeres', description: `${events.length} esemény exportálva.` });
    } catch {
      toast({ title: 'Export hiba', variant: 'destructive' });
    } finally {
      setExporting(null);
    }
  };

  const exportJSON = async () => {
    setExporting('json');
    try {
      const events = await fetchEvents();
      if (!events.length) {
        toast({ title: 'Nincs adat', description: 'A megadott szűrőkkel nincs exportálható esemény.' });
        return;
      }

      const exportData = {
        exportedAt: new Date().toISOString(),
        companyId: companyId || 'all',
        companyName: companyName || 'Összes',
        dateRange: { from: dateFrom || null, to: dateTo || null },
        totalEvents: events.length,
        events: events.map(e => ({
          ...e,
          event_label: EVENT_LABELS[e.event_type] || e.event_type,
        })),
      };

      const json = JSON.stringify(exportData, null, 2);
      const baseName = companyName ? `audit-${companyName.replace(/\s+/g, '-')}` : 'audit-export';
      downloadFile(json, generateFileNameWithTime(baseName, 'json'), 'application/json');
      toast({ title: 'Export sikeres', description: `${events.length} esemény exportálva.` });
    } catch {
      toast({ title: 'Export hiba', variant: 'destructive' });
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-3 p-3 bg-muted/30 rounded-lg border">
      <h4 className="text-sm font-medium flex items-center gap-2">
        <Download className="h-4 w-4" />
        Audit export
      </h4>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Kezdő dátum</Label>
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="text-xs"
          />
        </div>
        <div>
          <Label className="text-xs">Záró dátum</Label>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="text-xs"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={exportCSV}
          disabled={exporting !== null}
          className="flex-1"
        >
          {exporting === 'csv' ? (
            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
          ) : (
            <FileText className="h-3.5 w-3.5 mr-1.5" />
          )}
          CSV
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={exportJSON}
          disabled={exporting !== null}
          className="flex-1"
        >
          {exporting === 'json' ? (
            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5 mr-1.5" />
          )}
          JSON
        </Button>
      </div>
    </div>
  );
}
