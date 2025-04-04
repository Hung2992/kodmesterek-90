
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Database, Shield, Network, AlertCircle, Check, Clock, RefreshCw } from "lucide-react";
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface Transaction {
  id: string;
  type: 'contract' | 'token' | 'data';
  hash: string;
  status: 'confirmed' | 'pending' | 'failed';
  timestamp: string;
  from?: string;
  to?: string;
  value?: string;
  gasUsed?: string;
  blockNumber?: number;
  securityLevel: 'high' | 'medium' | 'low';
}

export function BlockchainTransactions() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("transactions");
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: "tx1",
      type: 'contract',
      hash: '0x3a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b',
      status: 'confirmed',
      timestamp: '2025-04-04 09:23',
      from: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      to: '0x8945cd66815dC94CEE72d9cB33c7909ac7F4a7c4',
      value: '2.5 ETH',
      gasUsed: '0.00042',
      blockNumber: 12345678,
      securityLevel: 'high'
    },
    {
      id: "tx2",
      type: 'token',
      hash: '0x9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a',
      status: 'pending',
      timestamp: '2025-04-04 10:15',
      from: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      to: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      value: '1250 NEXUS',
      securityLevel: 'medium'
    },
    {
      id: "tx3",
      type: 'data',
      hash: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b',
      status: 'failed',
      timestamp: '2025-04-04 08:45',
      from: '0x8945cd66815dC94CEE72d9cB33c7909ac7F4a7c4',
      to: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      securityLevel: 'low'
    }
  ]);
  
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    
    // Simulate blockchain data refresh
    setTimeout(() => {
      setIsRefreshing(false);
      
      toast({
        title: "Blokklánc adatok frissítve",
        description: "A legfrissebb tranzakciós adatok betöltve.",
      });
    }, 2000);
  };
  
  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'confirmed':
        return <Check className="h-3.5 w-3.5 text-green-500" />;
      case 'pending':
        return <Clock className="h-3.5 w-3.5 text-yellow-500" />;
      case 'failed':
        return <AlertCircle className="h-3.5 w-3.5 text-red-500" />;
      default:
        return null;
    }
  };
  
  const getTypeIcon = (type: string) => {
    switch(type) {
      case 'contract':
        return <Database className="h-3.5 w-3.5" />;
      case 'token':
        return <Shield className="h-3.5 w-3.5" />;
      case 'data':
        return <Network className="h-3.5 w-3.5" />;
      default:
        return null;
    }
  };
  
  const getSecurityBadge = (level: 'high' | 'medium' | 'low') => {
    switch(level) {
      case 'high':
        return (
          <Badge className="bg-green-600 text-white hover:bg-green-700 flex items-center gap-1">
            <Shield className="w-3 h-3" /> Magas
          </Badge>
        );
      case 'medium':
        return (
          <Badge className="bg-yellow-600 text-white hover:bg-yellow-700 flex items-center gap-1">
            <Shield className="w-3 h-3" /> Közepes
          </Badge>
        );
      case 'low':
        return (
          <Badge className="bg-red-600 text-white hover:bg-red-700 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Alacsony
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="bg-nexus-muted border-nexus-muted">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium flex items-center">
            <Database className="h-4 w-4 text-nexus-secondary mr-2" />
            Blokklánc Tranzakciók
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="h-8 text-xs bg-nexus border-nexus-muted hover:bg-nexus-muted"
            >
              {isRefreshing ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 mr-1 animate-spin" /> Frissítés...
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5 mr-1" /> Frissítés
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2 mb-4 bg-nexus border border-nexus-muted">
            <TabsTrigger value="transactions" className="text-xs">
              Tranzakciók
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs">
              Analitika
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="transactions" className="space-y-4 mt-0">
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {transactions.map((tx) => (
                <div key={tx.id} className="bg-nexus/80 rounded-lg border border-nexus-muted/30 p-3 text-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className={cn(
                        "p-1.5 rounded-full",
                        tx.status === 'confirmed' ? "bg-green-500/20" :
                        tx.status === 'pending' ? "bg-yellow-500/20" :
                        "bg-red-500/20"
                      )}>
                        {getStatusIcon(tx.status)}
                      </div>
                      <div className="flex items-center">
                        <span className="font-medium mr-2">
                          {tx.type === 'contract' ? 'Okosszerződés' : 
                           tx.type === 'token' ? 'Token Tranzakció' : 'Adat Tárolás'}
                        </span>
                        {getTypeIcon(tx.type)}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{tx.timestamp}</span>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 mb-2">
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">Tranzakció Hash</span>
                      <div className="flex items-center">
                        <span className="text-xs font-mono bg-nexus-muted px-2 py-1 rounded overflow-hidden overflow-ellipsis max-w-[200px] whitespace-nowrap">
                          {tx.hash}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-xs text-muted-foreground">Küldő</span>
                        <div className="text-xs font-mono truncate">{tx.from || '—'}</div>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground">Címzett</span>
                        <div className="text-xs font-mono truncate">{tx.to || '—'}</div>
                      </div>
                    </div>
                    
                    {tx.value && (
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-xs text-muted-foreground">Érték</span>
                          <div className="text-xs font-medium">{tx.value}</div>
                        </div>
                        {tx.gasUsed && (
                          <div>
                            <span className="text-xs text-muted-foreground">Felhasznált Gas</span>
                            <div className="text-xs">{tx.gasUsed} ETH</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-center pt-2 border-t border-nexus-muted/30">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Biztonság:</span>
                      {getSecurityBadge(tx.securityLevel)}
                    </div>
                    {tx.blockNumber && (
                      <div className="text-xs text-muted-foreground">
                        Block: <span className="font-mono">{tx.blockNumber}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="analytics" className="mt-0">
            <div className="bg-nexus/80 rounded-lg border border-nexus-muted/30 p-4">
              <h4 className="text-sm font-medium mb-3">Blokklánc hálózat statisztikák</h4>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-nexus p-3 rounded-md border border-nexus-muted/30">
                    <div className="text-xs text-muted-foreground mb-1">Aktív Csomópontok</div>
                    <div className="text-lg font-medium">487</div>
                  </div>
                  <div className="bg-nexus p-3 rounded-md border border-nexus-muted/30">
                    <div className="text-xs text-muted-foreground mb-1">Átlagos Gas Díj</div>
                    <div className="text-lg font-medium">24 Gwei</div>
                  </div>
                </div>
                
                <div className="bg-nexus p-3 rounded-md border border-nexus-muted/30">
                  <div className="text-xs text-muted-foreground mb-2">Konszenszus Biztonság</div>
                  <div className="flex items-center">
                    <div className="w-full bg-nexus-muted/50 rounded-full h-2.5">
                      <div className="bg-green-500 h-2.5 rounded-full" style={{ width: '93%' }}></div>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground ml-2">93%</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-nexus p-3 rounded-md border border-nexus-muted/30">
                    <div className="text-xs text-muted-foreground mb-1">Okosszerződések</div>
                    <div className="text-lg font-medium">248</div>
                  </div>
                  <div className="bg-nexus p-3 rounded-md border border-nexus-muted/30">
                    <div className="text-xs text-muted-foreground mb-1">Token Tranzakciók</div>
                    <div className="text-lg font-medium">1,453</div>
                  </div>
                  <div className="bg-nexus p-3 rounded-md border border-nexus-muted/30">
                    <div className="text-xs text-muted-foreground mb-1">Tranzakció/perc</div>
                    <div className="text-lg font-medium">38.7</div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
