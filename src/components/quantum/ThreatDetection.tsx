
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Shield, AlertTriangle, Eye, Lock, Search, UserX } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { logSecurityEvent } from '@/utils/quantum-security-utils';

interface ThreatPerson {
  id: string;
  name: string;
  activity: string;
  threatLevel: 'high' | 'medium' | 'low';
  location: string;
  lastSeen: string;
  status: 'active' | 'monitoring' | 'contained';
}

const mockThreats: ThreatPerson[] = [
  {
    id: 'TP001',
    name: 'Kovács István',
    activity: 'Jogosulatlan hozzáférés a kvantum adatbázishoz',
    threatLevel: 'high',
    location: 'Budapest, Magyarország',
    lastSeen: '10 perce',
    status: 'active'
  },
  {
    id: 'TP002',
    name: 'Nagy Béla',
    activity: 'Kvantum protokoll manipuláció kísérlet',
    threatLevel: 'medium',
    location: 'Debrecen, Magyarország',
    lastSeen: '1 órája',
    status: 'monitoring'
  },
  {
    id: 'TP003',
    name: 'Tóth Gábor',
    activity: 'Gyanús kvantum kriptográfiai aktivitás',
    threatLevel: 'high',
    location: 'Szeged, Magyarország',
    lastSeen: '30 perce',
    status: 'active'
  },
  {
    id: 'TP004',
    name: 'Szabó Péter',
    activity: 'Kvantum-titkosítás feltörési kísérlet',
    threatLevel: 'medium',
    location: 'Győr, Magyarország',
    lastSeen: '2 órája',
    status: 'monitoring'
  },
  {
    id: 'TP005',
    name: 'Kiss János',
    activity: 'DDoS támadás a kvantum szerverek ellen',
    threatLevel: 'high',
    location: 'Pécs, Magyarország',
    lastSeen: '5 perce',
    status: 'active'
  }
];

export function ThreatDetection() {
  const { toast } = useToast();
  const [threats, setThreats] = useState<ThreatPerson[]>(mockThreats);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedThreat, setSelectedThreat] = useState<ThreatPerson | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [scanActive, setScanActive] = useState(false);

  const filteredThreats = threats.filter(threat => 
    threat.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    threat.activity.toLowerCase().includes(searchTerm.toLowerCase()) ||
    threat.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleScan = () => {
    setScanActive(true);
    
    toast({
      title: "Fenyegetés szkennelés",
      description: "Valós idejű szkennelés indítva a potenciális fenyegetések kiszűrésére...",
      duration: 3000,
    });
    
    // Simulate finding a new threat after 3 seconds
    setTimeout(() => {
      const newThreat: ThreatPerson = {
        id: `TP00${threats.length + 1}`,
        name: 'Új Fenyegetés',
        activity: 'Kvantum adatkommunikáció lehallgatási kísérlet',
        threatLevel: 'high',
        location: 'Miskolc, Magyarország',
        lastSeen: 'most',
        status: 'active'
      };
      
      setThreats([newThreat, ...threats]);
      
      logSecurityEvent({
        type: 'intrusion',
        level: 'critical',
        description: `Új fenyegetés észlelve: ${newThreat.name} - ${newThreat.activity}`,
        timestamp: new Date(),
        source: 'Threat Scanner',
        affectedSystem: 'Quantum Communications'
      });
      
      setScanActive(false);
    }, 3000);
  };

  const handleThreatClick = (threat: ThreatPerson) => {
    setSelectedThreat(threat);
    setIsDialogOpen(true);
  };

  const handleContainThreat = () => {
    if (selectedThreat) {
      setThreats(threats.map(threat => 
        threat.id === selectedThreat.id 
          ? {...threat, status: 'contained'} 
          : threat
      ));
      
      toast({
        title: "Fenyegetés blokkolva",
        description: `${selectedThreat.name} tevékenysége sikeresen blokkolva.`,
        duration: 5000,
      });
      
      logSecurityEvent({
        type: 'access',
        level: 'medium',
        description: `Fenyegetés blokkolva: ${selectedThreat.name} - ${selectedThreat.activity}`,
        timestamp: new Date(),
        source: 'Security Response Team',
        affectedSystem: 'Access Control'
      });
      
      setIsDialogOpen(false);
    }
  };

  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium flex items-center">
            <UserX className="h-4 w-4 text-nexus-secondary mr-2" />
            Fenyegetés Felderítő
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className="text-xs bg-red-600 text-white px-2 py-0.5 rounded-full flex items-center">
              <AlertTriangle className="h-3 w-3 mr-1" />
              {threats.filter(t => t.status === 'active' && t.threatLevel === 'high').length} Aktív
            </div>
            <button
              className="text-xs bg-nexus-primary text-white px-2 py-0.5 rounded-full flex items-center"
              onClick={handleScan}
              disabled={scanActive}
            >
              <Search className="h-3 w-3 mr-1" />
              {scanActive ? 'Szkennelés...' : 'Szkennelés'}
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-3">
        <div className="mb-3">
          <input
            type="text"
            placeholder="Keresés név, tevékenység vagy hely szerint..."
            className="w-full px-3 py-1.5 text-sm bg-nexus border border-nexus-muted rounded-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          {filteredThreats.length > 0 ? (
            filteredThreats.map((threat) => (
              <div 
                key={threat.id}
                className="bg-nexus p-2 rounded-md cursor-pointer hover:bg-nexus/80 transition-colors"
                onClick={() => handleThreatClick(threat)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">{threat.name}</span>
                  <div className="flex items-center gap-1">
                    <Badge 
                      className={`text-xs ${
                        threat.threatLevel === 'high' ? 'bg-red-600 text-white' : 
                        threat.threatLevel === 'medium' ? 'bg-amber-500 text-black' : 
                        'bg-blue-500 text-white'
                      }`}
                    >
                      {threat.threatLevel}
                    </Badge>
                    <Badge 
                      className={`text-xs ${
                        threat.status === 'active' ? 'bg-red-600 text-white' : 
                        threat.status === 'monitoring' ? 'bg-amber-500 text-black' : 
                        'bg-green-500 text-white'
                      }`}
                    >
                      {threat.status}
                    </Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{threat.activity}</p>
                <div className="flex justify-between mt-1 text-xs">
                  <span>{threat.location}</span>
                  <span>Utoljára: {threat.lastSeen}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              Nincs találat a keresési feltételeknek megfelelően.
            </div>
          )}
        </div>
      </CardContent>
      
      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              Fenyegetés Részletei
              {selectedThreat && (
                <Badge 
                  className={`text-xs ${
                    selectedThreat.threatLevel === 'high' ? 'bg-red-600 text-white' : 
                    selectedThreat.threatLevel === 'medium' ? 'bg-amber-500 text-black' : 
                    'bg-blue-500 text-white'
                  }`}
                >
                  {selectedThreat.threatLevel}
                </Badge>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selectedThreat && (
                <div className="space-y-2 mt-2">
                  <div>
                    <span className="font-semibold">Azonosító:</span> {selectedThreat.id}
                  </div>
                  <div>
                    <span className="font-semibold">Név:</span> {selectedThreat.name}
                  </div>
                  <div>
                    <span className="font-semibold">Tevékenység:</span> {selectedThreat.activity}
                  </div>
                  <div>
                    <span className="font-semibold">Hely:</span> {selectedThreat.location}
                  </div>
                  <div>
                    <span className="font-semibold">Utolsó aktivitás:</span> {selectedThreat.lastSeen}
                  </div>
                  <div>
                    <span className="font-semibold">Státusz:</span> {' '}
                    <Badge 
                      className={`text-xs ${
                        selectedThreat.status === 'active' ? 'bg-red-600 text-white' : 
                        selectedThreat.status === 'monitoring' ? 'bg-amber-500 text-black' : 
                        'bg-green-500 text-white'
                      }`}
                    >
                      {selectedThreat.status}
                    </Badge>
                  </div>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <button 
              className="bg-nexus-muted text-foreground hover:bg-nexus/80 px-4 py-2 rounded-md text-sm"
              onClick={() => setIsDialogOpen(false)}
            >
              Bezárás
            </button>
            
            {selectedThreat && selectedThreat.status !== 'contained' && (
              <button 
                className="bg-red-600 text-white hover:bg-red-700 px-4 py-2 rounded-md text-sm"
                onClick={handleContainThreat}
              >
                Blokkolás
              </button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
