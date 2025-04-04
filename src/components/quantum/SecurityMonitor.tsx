
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, AlertTriangle, Activity, Lock } from "lucide-react";
import { cn } from '@/lib/utils';
import { SecurityEvent, ThreatLevel, createSecurityAlert, getThreatLevelClass } from "@/utils/quantum-security-utils";

// Mock security events - in a real application, these would come from an API or monitoring system
const mockSecurityEvents: SecurityEvent[] = [
  {
    type: 'intrusion',
    level: 'high',
    description: 'Északi szektor kvantumhálózatán gyanús tevékenység észlelve. Potenciális adatszivárgás.',
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    source: 'Network Monitor',
    affectedSystem: 'Quantum Core Network'
  },
  {
    type: 'vulnerability',
    level: 'medium',
    description: 'Kódminőségi probléma: nem megfelelő kvantumbit inicializáció az L3 modulban.',
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
    source: 'Code Quality Scanner',
    affectedSystem: 'Quantum Simulator'
  },
  {
    type: 'anomaly',
    level: 'critical',
    description: 'DDoS támadás kísérlet észlelve a központi kvantum-feldolgozó egység ellen.',
    timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
    source: 'Intrusion Detection System',
    affectedSystem: 'Central Quantum Processing Unit'
  },
  {
    type: 'audit',
    level: 'low',
    description: 'A rendszerkövetési napló kvantumos kriptográfiai naplózása frissítve.',
    timestamp: new Date(Date.now() - 1000 * 60 * 180), // 3 hours ago
    source: 'Audit System',
    affectedSystem: 'Quantum Logging Service'
  },
  {
    type: 'access',
    level: 'high',
    description: 'Jogosulatlan hozzáférés kísérlete a kvantum-kulcscsere protokollhoz.',
    timestamp: new Date(Date.now() - 1000 * 60 * 240), // 4 hours ago
    source: 'Access Control System',
    affectedSystem: 'QKD Infrastructure'
  }
];

export function SecurityMonitor() {
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>(mockSecurityEvents);
  const [filterLevel, setFilterLevel] = useState<ThreatLevel | 'all'>('all');
  
  const filteredEvents = filterLevel === 'all' 
    ? securityEvents 
    : securityEvents.filter(event => event.level === filterLevel);
    
  // Calculate threat statistics
  const criticalCount = securityEvents.filter(e => e.level === 'critical').length;
  const highCount = securityEvents.filter(e => e.level === 'high').length;
  const mediumCount = securityEvents.filter(e => e.level === 'medium').length;
  const lowCount = securityEvents.filter(e => e.level === 'low').length;
  
  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium flex items-center">
            <Shield className="h-4 w-4 text-nexus-secondary mr-2" />
            Biztonsági Figyelő
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className="text-xs bg-red-600 text-white px-2 py-0.5 rounded-full flex items-center">
              <AlertTriangle className="h-3 w-3 mr-1" />
              {criticalCount + highCount} Magas Kockázat
            </div>
            <div className="text-xs bg-nexus-secondary/20 text-nexus-secondary px-2 py-0.5 rounded-full flex items-center">
              <Activity className="h-3 w-3 mr-1" />
              Aktív
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-3">
        <div className="flex justify-between mb-3">
          <div className="text-xs text-muted-foreground">Fenyegetési statisztika:</div>
          <div className="flex gap-2 text-xs">
            <Badge className="bg-red-600">Kritikus: {criticalCount}</Badge>
            <Badge className="bg-amber-500">Magas: {highCount}</Badge>
            <Badge className="bg-yellow-400 text-black">Közepes: {mediumCount}</Badge>
            <Badge className="bg-blue-500">Alacsony: {lowCount}</Badge>
          </div>
        </div>
        
        <div className="mb-3">
          <div className="text-xs text-muted-foreground mb-1">Szűrés:</div>
          <div className="flex gap-1">
            <button 
              onClick={() => setFilterLevel('all')}
              className={cn(
                "px-2 py-0.5 rounded text-xs",
                filterLevel === 'all' ? "bg-nexus-primary text-white" : "bg-nexus hover:bg-nexus/80"
              )}
            >
              Mind
            </button>
            <button 
              onClick={() => setFilterLevel('critical')}
              className={cn(
                "px-2 py-0.5 rounded text-xs",
                filterLevel === 'critical' ? "bg-red-600 text-white" : "bg-nexus hover:bg-nexus/80"
              )}
            >
              Kritikus
            </button>
            <button 
              onClick={() => setFilterLevel('high')}
              className={cn(
                "px-2 py-0.5 rounded text-xs",
                filterLevel === 'high' ? "bg-amber-500 text-black" : "bg-nexus hover:bg-nexus/80"
              )}
            >
              Magas
            </button>
            <button 
              onClick={() => setFilterLevel('medium')}
              className={cn(
                "px-2 py-0.5 rounded text-xs",
                filterLevel === 'medium' ? "bg-yellow-400 text-black" : "bg-nexus hover:bg-nexus/80"
              )}
            >
              Közepes
            </button>
            <button 
              onClick={() => setFilterLevel('low')}
              className={cn(
                "px-2 py-0.5 rounded text-xs",
                filterLevel === 'low' ? "bg-blue-500 text-white" : "bg-nexus hover:bg-nexus/80"
              )}
            >
              Alacsony
            </button>
          </div>
        </div>
        
        <div className="space-y-3 mt-4">
          {filteredEvents.length > 0 ? (
            filteredEvents.map((event, index) => (
              <div key={index} className="mb-3">
                {createSecurityAlert(event)}
              </div>
            ))
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              Nincsenek a kiválasztott szintnek megfelelő események.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
