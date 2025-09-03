import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import type { SecurityAlert, MachineStatusRecord, AlertActionRecord } from '@/types/security';

interface SecurityRealtimeSubscriptions {
  alerts: SecurityAlert[];
  machineStatuses: MachineStatusRecord[];
  alertActions: AlertActionRecord[];
}

export function useSecurityRealtime() {
  const [subscriptions, setSubscriptions] = useState<SecurityRealtimeSubscriptions>({
    alerts: [],
    machineStatuses: [],
    alertActions: [],
  });

  useEffect(() => {
    // Security alerts channel
    const alertsChannel = supabase
      .channel('security-alerts-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'security_alerts'
      }, (payload) => {
        console.log('Security alert change:', payload);
        
        if (payload.eventType === 'INSERT') {
          const newAlert = payload.new as SecurityAlert;
          
          // Show toast for new high/critical alerts
          if (newAlert.severity === 'high' || newAlert.severity === 'critical') {
            toast({
              title: `🚨 ${newAlert.severity.toUpperCase()} Security Alert`,
              description: newAlert.title,
              variant: 'destructive',
            });
          }
          
          setSubscriptions(prev => ({
            ...prev,
            alerts: [newAlert, ...prev.alerts],
          }));
        } else if (payload.eventType === 'UPDATE') {
          const updatedAlert = payload.new as SecurityAlert;
          setSubscriptions(prev => ({
            ...prev,
            alerts: prev.alerts.map(alert => 
              alert.id === updatedAlert.id ? updatedAlert : alert
            ),
          }));
        } else if (payload.eventType === 'DELETE') {
          setSubscriptions(prev => ({
            ...prev,
            alerts: prev.alerts.filter(alert => alert.id !== payload.old.id),
          }));
        }
      })
      .subscribe();

    // Machine status channel
    const statusChannel = supabase
      .channel('machine-status-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'machine_status'
      }, (payload) => {
        console.log('Machine status change:', payload);
        
        if (payload.eventType === 'INSERT') {
          const newStatus = payload.new as MachineStatusRecord;
          
          // Show toast for critical status changes
          if (newStatus.status === 'offline') {
            toast({
              title: "🔴 Machine Offline",
              description: `Machine ${newStatus.machine_id} is now offline`,
              variant: 'destructive',
            });
          }
          
          setSubscriptions(prev => ({
            ...prev,
            machineStatuses: [newStatus, ...prev.machineStatuses],
          }));
        }
      })
      .subscribe();

    // Alert actions channel
    const actionsChannel = supabase
      .channel('alert-actions-realtime')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'alert_actions'
      }, (payload) => {
        console.log('Alert action:', payload);
        
        const newAction = payload.new as AlertActionRecord;
        setSubscriptions(prev => ({
          ...prev,
          alertActions: [newAction, ...prev.alertActions],
        }));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(alertsChannel);
      supabase.removeChannel(statusChannel);
      supabase.removeChannel(actionsChannel);
    };
  }, []);

  return {
    subscriptions,
    // Helper methods
    getLatestAlerts: () => subscriptions.alerts.slice(0, 10),
    getUnresolvedAlerts: () => subscriptions.alerts.filter(alert => !alert.is_resolved),
    getCriticalAlerts: () => subscriptions.alerts.filter(alert => 
      alert.severity === 'critical' && !alert.is_resolved
    ),
    getLatestStatusByMachine: (machineId: string) => 
      subscriptions.machineStatuses.find(status => status.machine_id === machineId),
    getOfflineMachines: () => subscriptions.machineStatuses
      .filter(status => status.status === 'offline')
      .map(status => status.machine_id),
  };
}

// Hook for subscribing to a specific alert's actions
export function useAlertActionsRealtime(alertId: number) {
  const [actions, setActions] = useState<AlertActionRecord[]>([]);

  useEffect(() => {
    const channel = supabase
      .channel(`alert-${alertId}-actions`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'alert_actions',
        filter: `alert_id=eq.${alertId}`
      }, (payload) => {
        const newAction = payload.new as AlertActionRecord;
        setActions(prev => [newAction, ...prev]);
        
        toast({
          title: "Alert Updated",
          description: `Alert has been ${newAction.action}d`,
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [alertId]);

  return actions;
}