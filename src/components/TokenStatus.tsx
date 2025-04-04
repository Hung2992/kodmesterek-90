
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, ArrowRight, X, RefreshCw } from "lucide-react";
import { cn } from '@/lib/utils';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter, 
  DialogClose
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface TokenTransaction {
  id: string;
  type: 'send' | 'receive' | 'project' | 'reward';
  amount: number;
  timestamp: string;
  from?: string;
  to?: string;
  status: 'confirmed' | 'pending' | 'failed';
}

export function TokenStatus() {
  const { toast } = useToast();
  const [userTokens, setUserTokens] = useState(12540);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showExchangeDialog, setShowExchangeDialog] = useState(false);
  const [sendAmount, setSendAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [exchangeAmount, setExchangeAmount] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const allocations = [
    { name: "Projektek finanszírozása", percentage: 65, color: "bg-nexus-primary" },
    { name: "Jutalmak", percentage: 23, color: "bg-nexus-secondary" },
    { name: "Tartalék", percentage: 12, color: "bg-nexus-accent" },
  ];

  const [transactions] = useState<TokenTransaction[]>([
    {
      id: "txn-001",
      type: 'receive',
      amount: 1500,
      timestamp: '2025-04-03 14:23',
      from: 'Globális Kincstár',
      status: 'confirmed'
    },
    {
      id: "txn-002",
      type: 'project',
      amount: 450,
      timestamp: '2025-04-03 10:15',
      to: 'Északi Szektor Védelmi Projekt',
      status: 'confirmed'
    },
    {
      id: "txn-003",
      type: 'send',
      amount: 200,
      timestamp: '2025-04-02 09:30',
      to: 'Kovács Anna',
      status: 'confirmed'
    }
  ]);

  const handleSendTokens = () => {
    if (!recipient || !sendAmount || parseInt(sendAmount) <= 0) {
      toast({
        title: "Hibás adat",
        description: "Kérjük adjon meg érvényes címzettet és összeget",
        variant: "destructive"
      });
      return;
    }

    const amount = parseInt(sendAmount);
    if (amount > userTokens) {
      toast({
        title: "Nem elegendő token",
        description: "Nincs elegendő tokened a tranzakció végrehajtásához",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    // Simulate blockchain transaction
    setTimeout(() => {
      setUserTokens(prev => prev - amount);
      setIsProcessing(false);
      setShowSendDialog(false);
      setSendAmount("");
      setRecipient("");
      
      toast({
        title: "Tranzakció sikeresen feldolgozva",
        description: `${amount} token elküldve: ${recipient}`,
      });
    }, 2000);
  };

  const handleExchangeTokens = () => {
    if (!exchangeAmount || parseInt(exchangeAmount) <= 0) {
      toast({
        title: "Hibás összeg",
        description: "Kérjük adjon meg érvényes összeget",
        variant: "destructive"
      });
      return;
    }

    const amount = parseInt(exchangeAmount);
    if (amount > userTokens) {
      toast({
        title: "Nem elegendő token",
        description: "Nincs elegendő tokened a váltás végrehajtásához",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    // Simulate exchange process
    setTimeout(() => {
      setUserTokens(prev => prev - amount);
      setIsProcessing(false);
      setShowExchangeDialog(false);
      setExchangeAmount("");
      
      toast({
        title: "Váltás sikeresen feldolgozva",
        description: `${amount} token átváltva decentralizált hálózaton keresztül`,
      });
    }, 2000);
  };

  return (
    <Card className="bg-nexus-muted border-nexus-muted">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">
            Nexus Token Státusz
          </CardTitle>
          <div className="text-sm font-mono text-nexus-accent">{userTokens.toLocaleString()}<span className="text-nexus-secondary ml-1">τ</span></div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex justify-center space-x-6 mb-4">
          {allocations.map((allocation, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="relative mb-2">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="transparent"
                    className="text-nexus-muted/20"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 26}`}
                    strokeDashoffset={`${2 * Math.PI * 26 * (1 - allocation.percentage / 100)}`}
                    className={allocation.color.replace('bg-', 'text-')}
                  />
                </svg>
                <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs font-medium">
                  {allocation.percentage}%
                </span>
              </div>
              <div className="text-xs text-center">{allocation.name}</div>
            </div>
          ))}
        </div>
        
        <div className="pt-2 grid grid-cols-2 gap-2">
          <button 
            className="text-center px-3 py-1.5 text-xs bg-nexus-muted hover:bg-nexus/80 border border-nexus-muted rounded-md"
            onClick={() => setShowSendDialog(true)}
          >
            Token Küldés
          </button>
          <button 
            className="text-center px-3 py-1.5 text-xs text-white bg-nexus-primary hover:bg-nexus-primary/90 rounded-md"
            onClick={() => setShowExchangeDialog(true)}
          >
            Váltás
          </button>
        </div>
        
        <button 
          className="w-full mt-2 text-center text-xs text-nexus-secondary hover:underline flex items-center justify-center"
          onClick={() => setShowHistory(!showHistory)}
        >
          {showHistory ? "Elrejtés" : "Tranzakciós előzmények"} 
          <RefreshCw className="ml-1 h-3 w-3" />
        </button>
        
        {showHistory && (
          <div className="mt-2 space-y-2 max-h-32 overflow-y-auto text-xs">
            {transactions.map(transaction => (
              <div 
                key={transaction.id}
                className="bg-nexus/30 rounded-md p-2 border border-nexus-muted/30"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <span className={cn(
                      transaction.type === 'receive' || transaction.type === 'reward' 
                        ? "text-green-500" 
                        : "text-nexus-accent"
                    )}>
                      {transaction.type === 'receive' || transaction.type === 'reward' ? '+' : '-'}
                      {transaction.amount}τ
                    </span>
                    <span className="text-muted-foreground ml-2">{transaction.timestamp}</span>
                  </div>
                  <div className={cn(
                    "px-1.5 py-0.5 rounded text-[10px]",
                    transaction.status === 'confirmed' ? "bg-green-500/20 text-green-500" :
                    transaction.status === 'pending' ? "bg-yellow-500/20 text-yellow-500" :
                    "bg-red-500/20 text-red-500"
                  )}>
                    {transaction.status}
                  </div>
                </div>
                <div className="text-muted-foreground mt-1">
                  {transaction.type === 'receive' || transaction.type === 'reward' 
                    ? `Forrás: ${transaction.from}`
                    : `Címzett: ${transaction.to}`
                  }
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Send Token Dialog */}
      <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
        <DialogContent className="bg-nexus border-nexus-muted">
          <DialogHeader>
            <DialogTitle>Token Küldés</DialogTitle>
            <DialogDescription>
              Küldj tokeneket biztonságosan a hálózaton keresztül.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm">Címzett</label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Címzett neve vagy azonosítója"
                className="w-full bg-nexus border border-nexus-muted rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-nexus-secondary"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm">Összeg</label>
              <div className="flex items-center">
                <input
                  type="number"
                  min="1"
                  max={userTokens}
                  value={sendAmount}
                  onChange={(e) => setSendAmount(e.target.value)}
                  placeholder="Küldendő tokenek"
                  className="flex-1 bg-nexus border border-nexus-muted rounded-l-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-nexus-secondary"
                />
                <span className="bg-nexus-muted px-3 py-2 rounded-r-md text-sm">τ</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <Shield className="h-3 w-3 text-nexus-secondary" />
              <span>End-to-end titkosított tranzakció</span>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowSendDialog(false)}
              disabled={isProcessing}
              className="bg-nexus border-nexus-muted hover:bg-nexus-muted/80"
            >
              Mégsem
            </Button>
            <Button 
              onClick={handleSendTokens}
              disabled={isProcessing || !recipient || !sendAmount}
              className="bg-nexus-primary text-white hover:bg-nexus-primary/90"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Feldolgozás...
                </>
              ) : (
                <>
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Küldés
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Exchange Token Dialog */}
      <Dialog open={showExchangeDialog} onOpenChange={setShowExchangeDialog}>
        <DialogContent className="bg-nexus border-nexus-muted">
          <DialogHeader>
            <DialogTitle>Token Váltás</DialogTitle>
            <DialogDescription>
              Váltsd át tokeneidet a decentralizált hálózaton keresztül.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm">Token összeg</label>
              <div className="flex items-center">
                <input
                  type="number"
                  min="1"
                  max={userTokens}
                  value={exchangeAmount}
                  onChange={(e) => setExchangeAmount(e.target.value)}
                  placeholder="Átváltandó tokenek"
                  className="flex-1 bg-nexus border border-nexus-muted rounded-l-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-nexus-secondary"
                />
                <span className="bg-nexus-muted px-3 py-2 rounded-r-md text-sm">τ</span>
              </div>
            </div>
            
            <div className="p-3 border border-nexus-muted/50 rounded-md text-xs space-y-1">
              <div className="flex justify-between items-center">
                <span>Aktuális átváltási arány:</span>
                <span className="font-mono">1τ = 0.05 ETH</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Hálózati díj:</span>
                <span className="font-mono">0.002 ETH</span>
              </div>
              <div className="flex justify-between items-center font-medium pt-1 border-t border-nexus-muted/30 mt-1">
                <span>Becsült összeg:</span>
                <span className="font-mono text-nexus-secondary">
                  {exchangeAmount ? (parseFloat(exchangeAmount) * 0.05 - 0.002).toFixed(3) : '0.000'} ETH
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <Shield className="h-3 w-3 text-nexus-secondary" />
              <span>Biztonságos, blockchain alapú váltás</span>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowExchangeDialog(false)}
              disabled={isProcessing}
              className="bg-nexus border-nexus-muted hover:bg-nexus-muted/80"
            >
              Mégsem
            </Button>
            <Button 
              onClick={handleExchangeTokens}
              disabled={isProcessing || !exchangeAmount}
              className="bg-nexus-primary text-white hover:bg-nexus-primary/90"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Feldolgozás...
                </>
              ) : (
                <>
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Váltás
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
