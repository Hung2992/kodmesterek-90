import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { listNFT } from '@/lib/web3/marketplace';
import { ACTIVE_CHAIN, QCX_TOKEN } from '@/lib/web3/config';
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from 'sonner';
import { Plus, Tag, Loader2 } from 'lucide-react';
import { ethers } from 'ethers';

interface ListNFTFormProps {
  onSuccess?: (listingId: number) => void;
}

export const ListNFTForm: React.FC<ListNFTFormProps> = ({ onSuccess }) => {
  const { isConnected } = useWeb3();
  const [isLoading, setIsLoading] = useState(false);
  
  const [nftAddress, setNftAddress] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [price, setPrice] = useState('');
  const [is1155, setIs1155] = useState(false);
  const [amount, setAmount] = useState('1');
  const [paymentType, setPaymentType] = useState<'native' | 'qcx'>('native');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected) {
      toast.error('Csatlakoztasd a walleted');
      return;
    }

    if (!nftAddress || !tokenId || !price) {
      toast.error('Töltsd ki az összes mezőt');
      return;
    }

    if (!ethers.isAddress(nftAddress)) {
      toast.error('Érvénytelen NFT cím');
      return;
    }

    setIsLoading(true);
    try {
      toast.loading('NFT jóváhagyása...', { id: 'list' });
      
      const paymentToken = paymentType === 'qcx' 
        ? QCX_TOKEN.address 
        : ethers.ZeroAddress;

      const result = await listNFT(
        nftAddress,
        tokenId,
        price,
        paymentToken,
        is1155,
        parseInt(amount)
      );

      toast.success('NFT sikeresen listázva!', {
        id: 'list',
        description: (
          <a 
            href={`${ACTIVE_CHAIN.explorerUrl}/tx/${result.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Tranzakció megtekintése
          </a>
        ),
      });

      // Reset form
      setNftAddress('');
      setTokenId('');
      setPrice('');
      setAmount('1');
      
      onSuccess?.(result.listingId);
    } catch (error: any) {
      console.error('List error:', error);
      toast.error('Listázás sikertelen', {
        id: 'list',
        description: error.reason || error.message || 'Ismeretlen hiba'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Tag className="h-5 w-5" />
          NFT Listázása
        </CardTitle>
        <CardDescription>
          Add el az NFT-det a marketplace-en
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nftAddress">NFT Contract Cím</Label>
            <Input
              id="nftAddress"
              placeholder="0x..."
              value={nftAddress}
              onChange={(e) => setNftAddress(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tokenId">Token ID</Label>
            <Input
              id="tokenId"
              type="number"
              placeholder="1"
              value={tokenId}
              onChange={(e) => setTokenId(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="is1155">ERC-1155 (több példány)</Label>
            <Switch
              id="is1155"
              checked={is1155}
              onCheckedChange={setIs1155}
              disabled={isLoading}
            />
          </div>

          {is1155 && (
            <div className="space-y-2">
              <Label htmlFor="amount">Mennyiség</Label>
              <Input
                id="amount"
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isLoading}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="paymentType">Fizetési mód</Label>
            <Select 
              value={paymentType} 
              onValueChange={(v) => setPaymentType(v as 'native' | 'qcx')}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="native">{ACTIVE_CHAIN.currency}</SelectItem>
                <SelectItem value="qcx">{QCX_TOKEN.symbol}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">
              Ár ({paymentType === 'native' ? ACTIVE_CHAIN.currency : QCX_TOKEN.symbol})
            </Label>
            <Input
              id="price"
              type="number"
              step="0.001"
              min="0"
              placeholder="0.1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={!isConnected || isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Feldolgozás...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                NFT Listázása
              </>
            )}
          </Button>

          {!isConnected && (
            <p className="text-sm text-muted-foreground text-center">
              Csatlakoztasd a walleted a listázáshoz
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
};

export default ListNFTForm;
