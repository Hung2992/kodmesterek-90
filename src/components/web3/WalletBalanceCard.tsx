import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wallet, Coins, ExternalLink, Copy, Check } from 'lucide-react';
import { useWeb3 } from '@/contexts/Web3Context';
import { ACTIVE_CHAIN } from '@/lib/web3/config';
import { useState } from 'react';
import { Link } from 'react-router-dom';

interface WalletBalanceCardProps {
  compact?: boolean;
}

export function WalletBalanceCard({ compact = false }: WalletBalanceCardProps) {
  const { address, isConnected, balance, qcxBalance, connect, chainId } = useWeb3();
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '';
  const isWrongNetwork = chainId !== ACTIVE_CHAIN.chainId;

  if (!isConnected) {
    return (
      <Card className={compact ? 'bg-card/50' : ''}>
        <CardHeader className={compact ? 'pb-2' : ''}>
          <CardTitle className={`flex items-center gap-2 ${compact ? 'text-base' : ''}`}>
            <Wallet className="h-5 w-5 text-primary" />
            Web3 Wallet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Csatlakoztasd a tárcádat a QCX egyenleg megtekintéséhez és fizetéshez.
          </p>
          <Button onClick={connect} className="w-full">
            <Wallet className="mr-2 h-4 w-4" />
            Tárca Csatlakoztatása
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={compact ? 'bg-card/50' : ''}>
      <CardHeader className={compact ? 'pb-2' : ''}>
        <CardTitle className={`flex items-center justify-between ${compact ? 'text-base' : ''}`}>
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Web3 Wallet
          </div>
          <div className="flex items-center gap-1">
            <span className={`h-2 w-2 rounded-full ${isWrongNetwork ? 'bg-yellow-500' : 'bg-green-500'}`} />
            <span className="text-xs text-muted-foreground">
              {isWrongNetwork ? 'Wrong Network' : 'Polygon'}
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Address */}
        <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
          <span className="text-sm font-mono">{shortAddress}</span>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copyAddress}>
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-7 w-7"
              asChild
            >
              <a 
                href={`${ACTIVE_CHAIN.explorerUrl}/address/${address}`} 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
          </div>
        </div>

        {/* Balances */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-gradient-to-br from-purple-500/10 to-purple-600/5 rounded-lg border border-purple-500/20">
            <div className="flex items-center gap-2 mb-1">
              <Coins className="h-4 w-4 text-purple-500" />
              <span className="text-xs text-muted-foreground">MATIC</span>
            </div>
            <p className="text-lg font-bold">{balance}</p>
          </div>
          <div className="p-3 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20">
            <div className="flex items-center gap-2 mb-1">
              <Coins className="h-4 w-4 text-primary" />
              <span className="text-xs text-muted-foreground">QCX</span>
            </div>
            <p className="text-lg font-bold">{qcxBalance}</p>
          </div>
        </div>

        {/* Actions */}
        <Button asChild variant="outline" className="w-full">
          <Link to="/web3-pricing">
            <Coins className="mr-2 h-4 w-4" />
            Előfizetés QCX-szel
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
