import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  ShieldCheck, 
  ShieldX, 
  FileText, 
  CreditCard, 
  UserCheck,
  Loader2,
  History,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Layers
} from 'lucide-react';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';
import { AuditDiffViewer } from './AuditDiffViewer';
import { AuditExportControls } from './AuditExportControls';

interface AuditEvent {
  id: string;
  company_id: string;
  event_type: string;
  actor_id: string | null;
  actor_display_name: string | null;
  actor_role: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

interface CompanyAuditTimelineProps {
  companyId: string;
  companyName?: string;
}

const EVENT_TYPE_CONFIG: Record<string, { 
  icon: React.ElementType; 
  label: string; 
  variant: 'default' | 'secondary' | 'destructive' | 'outline' 
}> = {
  verification_granted: { icon: ShieldCheck, label: 'Hitelesítés megadva', variant: 'default' },
  verification_revoked: { icon: ShieldX, label: 'Hitelesítés visszavonva', variant: 'destructive' },
  profile_updated: { icon: UserCheck, label: 'Profil frissítve', variant: 'secondary' },
  document_uploaded: { icon: FileText, label: 'Dokumentum feltöltve', variant: 'secondary' },
  document_verified: { icon: FileText, label: 'Dokumentum ellenőrizve', variant: 'default' },
  document_rejected: { icon: FileText, label: 'Dokumentum elutasítva', variant: 'destructive' },
  bank_account_added: { icon: CreditCard, label: 'Bankszámla hozzáadva', variant: 'secondary' },
  bank_account_verified: { icon: CreditCard, label: 'Bankszámla ellenőrizve', variant: 'default' },
  onboarding_started: { icon: UserCheck, label: 'Onboarding elindítva', variant: 'outline' },
  onboarding_completed: { icon: UserCheck, label: 'Onboarding befejezve', variant: 'default' },
};

interface BulkGroup {
  bulkId: string;
  events: AuditEvent[];
  actor: string | null;
  eventType: string;
  createdAt: string;
}

function groupByBulkId(events: AuditEvent[]): (AuditEvent | BulkGroup)[] {
  const result: (AuditEvent | BulkGroup)[] = [];
  const bulkMap = new Map<string, AuditEvent[]>();
  const standalone: AuditEvent[] = [];

  for (const event of events) {
    const bulkId = (event.metadata as Record<string, unknown>)?.bulk_id as string | undefined;
    if (bulkId) {
      if (!bulkMap.has(bulkId)) bulkMap.set(bulkId, []);
      bulkMap.get(bulkId)!.push(event);
    } else {
      standalone.push(event);
    }
  }

  // Merge bulk groups and standalone events, sorted by time
  const allItems: { time: string; item: AuditEvent | BulkGroup }[] = [];

  for (const [bulkId, groupEvents] of bulkMap) {
    allItems.push({
      time: groupEvents[0].created_at,
      item: {
        bulkId,
        events: groupEvents,
        actor: groupEvents[0].actor_display_name,
        eventType: groupEvents[0].event_type,
        createdAt: groupEvents[0].created_at,
      },
    });
  }

  for (const event of standalone) {
    allItems.push({ time: event.created_at, item: event });
  }

  allItems.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
  return allItems.map(i => i.item);
}

function isBulkGroup(item: AuditEvent | BulkGroup): item is BulkGroup {
  return 'bulkId' in item;
}

function BulkGroupItem({ group }: { group: BulkGroup }) {
  const [isOpen, setIsOpen] = useState(false);
  const config = EVENT_TYPE_CONFIG[group.eventType] || {
    icon: History, label: group.eventType, variant: 'outline' as const,
  };
  const Icon = config.icon;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="relative pl-8">
        <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-accent border-2 border-primary/30 flex items-center justify-center">
          <Layers className="h-3 w-3 text-primary" />
        </div>
        <div className="bg-accent/30 rounded-lg p-3 border border-primary/10">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full justify-between p-0 h-auto hover:bg-transparent">
              <div className="flex items-center gap-2">
                <Badge variant={config.variant} className="text-xs">
                  {config.label}
                </Badge>
                <Badge variant="outline" className="text-xs bg-primary/5 text-primary">
                  {group.events.length}×
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {format(new Date(group.createdAt), 'yyyy. MM. dd. HH:mm', { locale: hu })}
                </span>
                {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </div>
            </Button>
          </CollapsibleTrigger>
          {group.actor && (
            <p className="text-xs text-muted-foreground mt-1">
              Végrehajtó: <span className="font-medium text-foreground">{group.actor}</span>
            </p>
          )}
          <CollapsibleContent>
            <div className="mt-2 space-y-2 border-t border-border/50 pt-2">
              {group.events.map(event => (
                <SingleEventItem key={event.id} event={event} compact />
              ))}
            </div>
          </CollapsibleContent>
        </div>
      </div>
    </Collapsible>
  );
}

function SingleEventItem({ event, compact = false }: { event: AuditEvent; compact?: boolean }) {
  const [showDiff, setShowDiff] = useState(false);
  const config = EVENT_TYPE_CONFIG[event.event_type] || {
    icon: History, label: event.event_type, variant: 'outline' as const,
  };
  const Icon = config.icon;
  const hasDiff = event.old_values || event.new_values;

  return (
    <div className={compact ? '' : 'relative pl-8'}>
      {!compact && (
        <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-background border-2 border-border flex items-center justify-center">
          <Icon className="h-3 w-3 text-muted-foreground" />
        </div>
      )}
      <div className={`${compact ? 'p-2 bg-background/50' : 'bg-muted/30 p-3'} rounded-lg`}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            {compact && <Icon className="h-3 w-3 text-muted-foreground" />}
            <Badge variant={config.variant} className="text-xs">
              {config.label}
            </Badge>
          </div>
          <span className="text-xs text-muted-foreground">
            {format(new Date(event.created_at), compact ? 'HH:mm:ss' : 'yyyy. MM. dd. HH:mm', { locale: hu })}
          </span>
        </div>
        
        {!compact && event.actor_display_name && (
          <p className="text-sm">
            <span className="text-muted-foreground">Végrehajtó: </span>
            <span className="font-medium">{event.actor_display_name}</span>
            {event.actor_role && (
              <Badge variant="outline" className="ml-2 text-xs">
                {event.actor_role}
              </Badge>
            )}
          </p>
        )}
        
        {hasDiff && (
          <div className="mt-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-5 px-1.5 text-[10px] text-muted-foreground hover:text-foreground"
              onClick={() => setShowDiff(!showDiff)}
            >
              {showDiff ? 'Változások elrejtése' : 'Változások megtekintése'}
              {showDiff ? <ChevronDown className="h-3 w-3 ml-1" /> : <ChevronRight className="h-3 w-3 ml-1" />}
            </Button>
            {showDiff && (
              <div className="mt-1.5">
                <AuditDiffViewer oldValues={event.old_values} newValues={event.new_values} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function CompanyAuditTimeline({ companyId, companyName }: CompanyAuditTimelineProps) {
  const { data: events, isLoading, error } = useQuery({
    queryKey: ['company-audit-events', companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_audit_events')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false })
        .limit(100);
      
      if (error) throw error;
      return data as AuditEvent[];
    },
    enabled: !!companyId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 py-4 text-destructive">
        <AlertTriangle className="h-4 w-4" />
        <span className="text-sm">Hiba az audit események betöltésekor</span>
      </div>
    );
  }

  const groupedItems = groupByBulkId(events || []);

  return (
    <div className="space-y-4">
      {/* Export Controls */}
      <AuditExportControls companyId={companyId} companyName={companyName} />

      {/* Timeline */}
      {!events || events.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Nincsenek audit események</p>
        </div>
      ) : (
        <ScrollArea className="h-[350px] pr-4">
          <div className="relative">
            <div className="absolute left-3 top-0 bottom-0 w-px bg-border" />
            <div className="space-y-4">
              {groupedItems.map((item) => {
                if (isBulkGroup(item)) {
                  return <BulkGroupItem key={item.bulkId} group={item} />;
                }
                return <SingleEventItem key={item.id} event={item} />;
              })}
            </div>
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
