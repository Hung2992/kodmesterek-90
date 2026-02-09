import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  ShieldCheck, 
  ShieldX, 
  FileText, 
  CreditCard, 
  UserCheck,
  Loader2,
  History,
  AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';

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
}

const EVENT_TYPE_CONFIG: Record<string, { 
  icon: React.ElementType; 
  label: string; 
  variant: 'default' | 'secondary' | 'destructive' | 'outline' 
}> = {
  verification_granted: { 
    icon: ShieldCheck, 
    label: 'Hitelesítés megadva', 
    variant: 'default' 
  },
  verification_revoked: { 
    icon: ShieldX, 
    label: 'Hitelesítés visszavonva', 
    variant: 'destructive' 
  },
  profile_updated: { 
    icon: UserCheck, 
    label: 'Profil frissítve', 
    variant: 'secondary' 
  },
  document_uploaded: { 
    icon: FileText, 
    label: 'Dokumentum feltöltve', 
    variant: 'secondary' 
  },
  document_verified: { 
    icon: FileText, 
    label: 'Dokumentum ellenőrizve', 
    variant: 'default' 
  },
  document_rejected: { 
    icon: FileText, 
    label: 'Dokumentum elutasítva', 
    variant: 'destructive' 
  },
  bank_account_added: { 
    icon: CreditCard, 
    label: 'Bankszámla hozzáadva', 
    variant: 'secondary' 
  },
  bank_account_verified: { 
    icon: CreditCard, 
    label: 'Bankszámla ellenőrizve', 
    variant: 'default' 
  },
  onboarding_started: { 
    icon: UserCheck, 
    label: 'Onboarding elindítva', 
    variant: 'outline' 
  },
  onboarding_completed: { 
    icon: UserCheck, 
    label: 'Onboarding befejezve', 
    variant: 'default' 
  },
};

export function CompanyAuditTimeline({ companyId }: CompanyAuditTimelineProps) {
  const { data: events, isLoading, error } = useQuery({
    queryKey: ['company-audit-events', companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_audit_events')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false })
        .limit(50);
      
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

  if (!events || events.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">Nincsenek audit események</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[300px] pr-4">
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-3 top-0 bottom-0 w-px bg-border" />
        
        <div className="space-y-4">
          {events.map((event, index) => {
            const config = EVENT_TYPE_CONFIG[event.event_type] || {
              icon: History,
              label: event.event_type,
              variant: 'outline' as const,
            };
            const Icon = config.icon;

            return (
              <div key={event.id} className="relative pl-8">
                {/* Timeline dot */}
                <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-background border-2 border-border flex items-center justify-center">
                  <Icon className="h-3 w-3 text-muted-foreground" />
                </div>
                
                <div className="bg-muted/30 rounded-lg p-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <Badge variant={config.variant} className="text-xs">
                      {config.label}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(event.created_at), 'yyyy. MM. dd. HH:mm', { locale: hu })}
                    </span>
                  </div>
                  
                  {event.actor_display_name && (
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
                  
                  {/* Show old/new values for verification changes */}
                  {(event.event_type === 'verification_granted' || event.event_type === 'verification_revoked') && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Státusz: {event.old_values?.is_verified ? 'Hitelesített' : 'Nem hitelesített'} 
                      → {event.new_values?.is_verified ? 'Hitelesített' : 'Nem hitelesített'}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ScrollArea>
  );
}
