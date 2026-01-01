import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { createTrade } from '@/lib/web3/marketplace';
import { ACTIVE_CHAIN, QCX_TOKEN } from '@/lib/web3/config';
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from 'sonner';
import { ArrowLeftRight, Loader2 } from 'lucide-react';
import { ethers } from 'ethers';

interface CreateTradeFormProps {
  onSuccess?: (tradeId: number) => void;
}

export const CreateTradeForm: React.FC<CreateTradeFormProps> = ({ onSuccess }) => {
  const { isConnected } = useWeb3();
  const [isLoading, setIsLoading] = useState(false);
  const [wantType, setWantType] = useState<'nft' | 'token'>('nft');
  
  // Offer (what I give)
  const [offerNft, setOfferNft] = useState('');
  const [offerTokenId, setOfferTokenId] = useState('');
  const [offerIs1155, setOfferIs1155] = useState(false);
  const [offerAmount, setOfferAmount] = useState('1');
  
  // Want (what I receive)
  const [wantNft, setWantNft] = useState('');
  const [wantTokenId, setWantTokenId] = useState('');
  const [wantIs1155, setWantIs1155] = useState(false);
  const [wantAmount, setWantAmount] = useState('1');
  const [wantToken, setWantToken] = useState('');
  
  // Duration
  const [durationDays, setDurationDays] = useState('7');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected) {
      toast.error('Csatlakoztasd a walleted');
      return;
    }

    if (!offerNft || !offerTokenId) {
      toast.error('Add meg az ajánlott NFT adatait');
      return;
    }

    if (wantType === 'nft' && (!wantNft || !wantTokenId)) {
      toast.error('Add meg a kért NFT adatait');
      return;
    }

    if (wantType === 'token' && (!wantToken || !wantAmount)) {
      toast.error('Add meg a kért token adatait');
      return;
    }

    setIsLoading(true);
    try {
      toast.loading('Trade létrehozása...', { id: 'trade' });
      
      const result = await createTrade(
        offerNft,
        offerTokenId,
        parseInt(offerAmount),
        offerIs1155,
        wantType === 'nft' ? wantNft : ethers.ZeroAddress,
        wantType === 'nft' ? wantTokenId : 0,
        wantAmount,
        wantIs1155,
        wantType === 'token' ? wantToken : ethers.ZeroAddress,
        parseInt(durationDays)
      );

      toast.success('Trade sikeresen létrehozva!', {
        id: 'trade',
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
      setOfferNft('');
      setOfferTokenId('');
      setWantNft('');
      setWantTokenId('');
      setWantToken('');
      setWantAmount('1');
      
      onSuccess?.(result.tradeId);
    } catch (error: any) {
      console.error('Trade error:', error);
      toast.error('Trade létrehozás sikertelen', {
        id: 'trade',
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
          <ArrowLeftRight className="h-5 w-5" />
          P2P Trade Létrehozása
        </CardTitle>
        <CardDescription>
          Cseréld el az NFT-det másik NFT-re vagy tokenre
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Offer Section */}
          <div className="space-y-4 p-4 border rounded-lg">
            <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
              Amit adok
            </h4>
            
            <div className="space-y-2">
              <Label>NFT Contract Cím</Label>
              <Input
                placeholder="0x..."
                value={offerNft}
                onChange={(e) => setOfferNft(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Token ID</Label>
                <Input
                  type="number"
                  placeholder="1"
                  value={offerTokenId}
                  onChange={(e) => setOfferTokenId(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              
              {offerIs1155 && (
                <div className="space-y-2">
                  <Label>Mennyiség</Label>
                  <Input
                    type="number"
                    min="1"
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <Label>ERC-1155</Label>
              <Switch
                checked={offerIs1155}
                onCheckedChange={setOfferIs1155}
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Divider */}
          <div className="flex items-center justify-center">
            <ArrowLeftRight className="h-6 w-6 text-primary" />
          </div>

          {/* Want Section */}
          <div className="space-y-4 p-4 border rounded-lg">
            <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
              Amit kérek
            </h4>

            <Tabs value={wantType} onValueChange={(v) => setWantType(v as 'nft' | 'token')}>
              <TabsList className="w-full">
                <TabsTrigger value="nft" className="flex-1">NFT</TabsTrigger>
                <TabsTrigger value="token" className="flex-1">Token</TabsTrigger>
              </TabsList>

              <TabsContent value="nft" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>NFT Contract Cím</Label>
                  <Input
                    placeholder="0x..."
                    value={wantNft}
                    onChange={(e) => setWantNft(e.target.value)}
                    disabled={isLoading}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Token ID</Label>
                    <Input
                      type="number"
                      placeholder="1"
                      value={wantTokenId}
                      onChange={(e) => setWantTokenId(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                  
                  {wantIs1155 && (
                    <div className="space-y-2">
                      <Label>Mennyiség</Label>
                      <Input
                        type="number"
                        min="1"
                        value={wantAmount}
                        onChange={(e) => setWantAmount(e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <Label>ERC-1155</Label>
                  <Switch
                    checked={wantIs1155}
                    onCheckedChange={setWantIs1155}
                    disabled={isLoading}
                  />
                </div>
              </TabsContent>

              <TabsContent value="token" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Token Contract (QCX esetén: {QCX_TOKEN.address.slice(0, 10)}...)</Label>
                  <Input
                    placeholder="0x... vagy hagyd üresen QCX-hez"
                    value={wantToken}
                    onChange={(e) => setWantToken(e.target.value || QCX_TOKEN.address)}
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Mennyiség</Label>
                  <Input
                    type="number"
                    step="0.001"
                    min="0"
                    placeholder="100"
                    value={wantAmount}
                    onChange={(e) => setWantAmount(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label>Érvényesség (nap)</Label>
            <Input
              type="number"
              min="1"
              max="30"
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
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
                <ArrowLeftRight className="h-4 w-4 mr-2" />
                Trade Létrehozása
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CreateTradeForm;
