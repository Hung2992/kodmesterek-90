import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useWeb3 } from '@/contexts/Web3Context';
import { ACTIVE_CHAIN, QCX_TOKEN } from '@/lib/web3/config';
import { Wallet, LogOut, RefreshCw, ExternalLink, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

const WalletButton: React.FC = () => {
  const { 
    address, 
    isConnecting, 
    isConnected, 
    chainId, 
    balance, 
    qcxBalance, 
    connect, 
    disconnect, 
    switchToPolygon 
  } = useWeb3();

  const [copied, setCopied] = React.useState(false);

  const isWrongNetwork = chainId !== null && chainId !== ACTIVE_CHAIN.chainId;
  
  const shortAddress = address 
    ? `${address.slice(0, 6)}...${address.slice(-4)}` 
    : '';

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      toast.success('Cím másolva');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const openExplorer = () => {
    if (address) {
      window.open(`${ACTIVE_CHAIN.explorerUrl}/address/${address}`, '_blank');
    }
  };

  if (!isConnected) {
    return (
      <Button 
        onClick={connect} 
        disabled={isConnecting}
        className="gap-2"
        variant="outline"
      >
        <Wallet className="h-4 w-4" />
        {isConnecting ? 'Csatlakozás...' : 'Wallet Csatlakoztatása'}
      </Button>
    );
  }

  if (isWrongNetwork) {
    return (
      <Button 
        onClick={switchToPolygon}
        variant="destructive"
        className="gap-2"
      >
        <RefreshCw className="h-4 w-4" />
        Váltás Polygon-ra
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          <div className="h-2 w-2 rounded-full bg-green-500" />
          <span className="font-mono">{shortAddress}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">Wallet</p>
            <p className="text-xs text-muted-foreground font-mono">{shortAddress}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <div className="px-2 py-2 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">MATIC</span>
            <span className="text-sm font-medium">{parseFloat(balance).toFixed(4)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">{QCX_TOKEN.symbol}</span>
            <span className="text-sm font-medium">{parseFloat(qcxBalance).toFixed(2)}</span>
          </div>
        </div>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={copyAddress}>
          {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
          Cím másolása
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={openExplorer}>
          <ExternalLink className="mr-2 h-4 w-4" />
          Explorer megnyitása
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={disconnect} className="text-destructive">
          <LogOut className="mr-2 h-4 w-4" />
          Lecsatlakozás
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default WalletButton;
