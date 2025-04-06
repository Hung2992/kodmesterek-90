
import { toast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Shield, AlertTriangle, Eye, Lock } from "lucide-react";

export type ThreatLevel = 'critical' | 'high' | 'medium' | 'low';
export type SecurityEvent = {
  type: 'intrusion' | 'anomaly' | 'audit' | 'vulnerability' | 'access' | 'data-breach';
  level: ThreatLevel;
  description: string;
  timestamp: Date;
  source?: string;
  affectedSystem?: string;
};

export function getThreatLevelClass(level: ThreatLevel): string {
  switch (level) {
    case 'critical': return "bg-red-600 text-white";
    case 'high': return "bg-amber-500 text-black";
    case 'medium': return "bg-yellow-400 text-black";
    case 'low': return "bg-blue-500 text-white";
    default: return "bg-gray-500 text-white";
  }
}

export function getThreatLevelIcon(level: ThreatLevel) {
  switch (level) {
    case 'critical': return AlertTriangle;
    case 'high': return Shield;
    case 'medium': return Eye;
    case 'low': return Lock;
    default: return AlertTriangle;
  }
}

export function logSecurityEvent(event: SecurityEvent): void {
  console.log(`[SECURITY ${event.level.toUpperCase()}]: ${event.type} - ${event.description}`);
  
  // Display toast notification for the event
  toast({
    title: `Biztonsági esemény: ${event.type}`,
    description: event.description,
    variant: event.level === 'critical' || event.level === 'high' ? 'destructive' : 'default',
    duration: event.level === 'critical' ? 10000 : 5000,
  });
}

export function createSecurityAlert(event: SecurityEvent) {
  const ThreatIcon = getThreatLevelIcon(event.level);
  
  return (
    <Alert variant={event.level === 'critical' || event.level === 'high' ? 'destructive' : 'default'}>
      <ThreatIcon className="h-4 w-4" />
      <AlertTitle className="flex items-center gap-2">
        {event.type.charAt(0).toUpperCase() + event.type.slice(1)} Riasztás
        <span className={`text-xs px-2 py-0.5 rounded ${getThreatLevelClass(event.level)}`}>
          {event.level.toUpperCase()}
        </span>
      </AlertTitle>
      <AlertDescription>
        {event.description}
        {event.source && (
          <div className="mt-2 text-xs">
            <strong>Forrás:</strong> {event.source}
          </div>
        )}
        {event.affectedSystem && (
          <div className="text-xs">
            <strong>Érintett rendszer:</strong> {event.affectedSystem}
          </div>
        )}
        <div className="text-xs mt-2">
          <strong>Időbélyeg:</strong> {event.timestamp.toLocaleString('hu-HU')}
        </div>
      </AlertDescription>
    </Alert>
  );
}
