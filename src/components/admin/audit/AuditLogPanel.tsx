import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';
import { 
  Shield, 
  ShieldX, 
  ShieldCheck, 
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Filter,
  RefreshCw,
  Download,
  User,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useAuditLog, AuditLogEntry, AuditLogFilters } from '@/hooks/useAuditLog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

/**
 * Audit Log Panel Component
 * 
 * Displays role change audit logs with filtering, diff view, and pagination.
 * Denied events are highlighted for security visibility.
 */
export const AuditLogPanel: React.FC = () => {
  const { entries, loading, error, fetchLogs, refresh } = useAuditLog();
  const [filters, setFilters] = useState<AuditLogFilters>({
    limit: 50,
    offset: 0,
  });
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchLogs(filters);
  }, [fetchLogs, filters]);

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const getActionIcon = (action: AuditLogEntry['action'], success: boolean) => {
    if (!success) {
      return <ShieldX className="h-5 w-5 text-destructive" />;
    }
    switch (action) {
      case 'grant':
        return <ShieldCheck className="h-5 w-5 text-primary" />;
      case 'revoke':
        return <ShieldAlert className="h-5 w-5 text-secondary-foreground" />;
      case 'grant_denied':
      case 'revoke_denied':
        return <ShieldX className="h-5 w-5 text-destructive" />;
      default:
        return <Shield className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getActionLabel = (action: AuditLogEntry['action']) => {
    switch (action) {
      case 'grant':
        return 'Jogosultság megadva';
      case 'revoke':
        return 'Jogosultság visszavonva';
      case 'grant_denied':
        return 'Jogosultság megadás megtagadva';
      case 'revoke_denied':
        return 'Jogosultság visszavonás megtagadva';
      default:
        return action;
    }
  };

  const getActionBadgeVariant = (action: AuditLogEntry['action'], success: boolean): 'default' | 'destructive' | 'outline' | 'secondary' => {
    if (!success || action.includes('denied')) {
      return 'destructive';
    }
    if (action === 'grant') {
      return 'default';
    }
    return 'secondary';
  };

  const exportToJson = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-log-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (error) {
    return (
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <ShieldX className="h-5 w-5" />
            Audit Log Hiba
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{error}</p>
          <Button className="mt-4" onClick={refresh}>
            Újrapróbálás
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Szerepkör Audit Log
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={loading}
            >
              <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
              Frissítés
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={exportToJson}
              disabled={entries.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Filters */}
        <div className="flex gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Szűrők:</span>
          </div>
          
          <Select
            value={filters.action || 'all'}
            onValueChange={(value) => 
              setFilters(prev => ({ 
                ...prev, 
                action: value === 'all' ? undefined : value as AuditLogFilters['action'],
                offset: 0,
              }))
            }
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Minden művelet" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Minden művelet</SelectItem>
              <SelectItem value="grant">Jogosultság megadva</SelectItem>
              <SelectItem value="revoke">Jogosultság visszavonva</SelectItem>
              <SelectItem value="grant_denied">Megadás megtagadva</SelectItem>
              <SelectItem value="revoke_denied">Visszavonás megtagadva</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.success === undefined ? 'all' : filters.success.toString()}
            onValueChange={(value) => 
              setFilters(prev => ({ 
                ...prev, 
                success: value === 'all' ? undefined : value === 'true',
                offset: 0,
              }))
            }
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Minden státusz" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Minden státusz</SelectItem>
              <SelectItem value="true">Sikeres</SelectItem>
              <SelectItem value="false">Sikertelen</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Log entries */}
        <ScrollArea className="h-[600px]">
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Nincs audit log bejegyzés</p>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => (
                <AuditLogEntryCard
                  key={entry.id}
                  entry={entry}
                  expanded={expandedIds.has(entry.id)}
                  onToggle={() => toggleExpanded(entry.id)}
                  getActionIcon={getActionIcon}
                  getActionLabel={getActionLabel}
                  getActionBadgeVariant={getActionBadgeVariant}
                />
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Pagination */}
        {entries.length > 0 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              {entries.length} bejegyzés
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={filters.offset === 0}
                onClick={() => 
                  setFilters(prev => ({
                    ...prev,
                    offset: Math.max(0, (prev.offset || 0) - (prev.limit || 50)),
                  }))
                }
              >
                Előző
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={entries.length < (filters.limit || 50)}
                onClick={() => 
                  setFilters(prev => ({
                    ...prev,
                    offset: (prev.offset || 0) + (prev.limit || 50),
                  }))
                }
              >
                Következő
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Sub-component for individual log entries
interface AuditLogEntryCardProps {
  entry: AuditLogEntry;
  expanded: boolean;
  onToggle: () => void;
  getActionIcon: (action: AuditLogEntry['action'], success: boolean) => React.ReactNode;
  getActionLabel: (action: AuditLogEntry['action']) => string;
  getActionBadgeVariant: (action: AuditLogEntry['action'], success: boolean) => 'default' | 'destructive' | 'outline' | 'secondary';
}

const AuditLogEntryCard: React.FC<AuditLogEntryCardProps> = ({
  entry,
  expanded,
  onToggle,
  getActionIcon,
  getActionLabel,
  getActionBadgeVariant,
}) => {
  const isDenied = entry.action.includes('denied') || !entry.success;

  return (
    <Collapsible open={expanded} onOpenChange={onToggle}>
      <div 
        className={cn(
          "border rounded-lg transition-colors",
          isDenied && "border-destructive/50 bg-destructive/5"
        )}
      >
        <CollapsibleTrigger asChild>
          <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50">
            <div className="flex items-center gap-4">
              {getActionIcon(entry.action, entry.success)}
              
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {entry.actor_display_name || 'System'}
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">
                    {entry.target_display_name || 'Unknown User'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Badge variant={getActionBadgeVariant(entry.action, entry.success)}>
                    {getActionLabel(entry.action)}
                  </Badge>
                  <Badge variant="outline">{entry.role_affected}</Badge>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {format(new Date(entry.created_at), 'yyyy.MM.dd HH:mm', { locale: hu })}
              </div>
              {expanded ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 pt-0 border-t">
            <div className="grid grid-cols-2 gap-4 mt-4">
              {/* Actor info */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Végrehajtó
                </h4>
                <div className="text-sm space-y-1">
                  <p>{entry.actor_display_name || 'System'}</p>
                  {entry.actor_roles && entry.actor_roles.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                      {entry.actor_roles.map(role => (
                        <Badge key={role} variant="outline" className="text-xs">
                          {role}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Role diff */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Szerepkör változás</h4>
                <div className="flex items-center gap-2 text-sm">
                  <div className="flex gap-1 flex-wrap">
                    {(entry.target_roles_before || []).map(role => (
                      <Badge 
                        key={role} 
                        variant={entry.target_roles_after?.includes(role) ? "outline" : "destructive"}
                        className="text-xs"
                      >
                        {role}
                      </Badge>
                    ))}
                    {(entry.target_roles_before || []).length === 0 && (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <div className="flex gap-1 flex-wrap">
                    {(entry.target_roles_after || []).map(role => (
                      <Badge 
                        key={role} 
                        variant={entry.target_roles_before?.includes(role) ? "outline" : "default"}
                        className="text-xs"
                      >
                        {role}
                      </Badge>
                    ))}
                    {(entry.target_roles_after || []).length === 0 && (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Reason */}
            {entry.reason && (
              <div className="mt-4 p-3 bg-muted rounded-md">
                <p className="text-sm">
                  <span className="font-medium">Indoklás: </span>
                  {entry.reason}
                </p>
              </div>
            )}

            {/* Metadata */}
            {(entry.ip_address || entry.user_agent) && (
              <div className="mt-4 text-xs text-muted-foreground space-y-1">
                {entry.ip_address && <p>IP: {entry.ip_address}</p>}
                {entry.user_agent && (
                  <p className="truncate" title={entry.user_agent}>
                    User Agent: {entry.user_agent}
                  </p>
                )}
              </div>
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};

export default AuditLogPanel;
