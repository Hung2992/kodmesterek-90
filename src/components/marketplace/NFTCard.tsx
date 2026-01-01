import React, { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatEther } from 'ethers';
import { ShoppingCart, Tag, User, ExternalLink } from 'lucide-react';
import { Listing, buyListing, formatPrice } from '@/lib/web3/marketplace';
import { ACTIVE_CHAIN, QCX_TOKEN } from '@/lib/web3/config';
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from 'sonner';

interface NFTCardProps {
  listing: Listing;
  onPurchased?: () => void;
}

export const NFTCard: React.FC<NFTCardProps> = ({ listing, onPurchased }) => {
  const { isConnected, address } = useWeb3();
  const [isLoading, setIsLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const isOwnListing = address?.toLowerCase() === listing.seller.toLowerCase();
  const isNativePayment = listing.paymentToken === '0x0000000000000000000000000000000000000000';
  const paymentSymbol = isNativePayment ? ACTIVE_CHAIN.currency : QCX_TOKEN.symbol;

  const handleBuy = async () => {
    if (!isConnected) {
      toast.error('Csatlakoztasd a walleted');
      return;
    }

    setIsLoading(true);
    try {
      toast.loading('Tranzakció feldolgozása...', { id: 'buy' });
      const txHash = await buyListing(listing.id);
      
      toast.success('Sikeres vásárlás!', {
        id: 'buy',
        description: (
          <a 
            href={`${ACTIVE_CHAIN.explorerUrl}/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Tranzakció megtekintése
          </a>
        ),
      });
      
      onPurchased?.();
    } catch (error: any) {
      console.error('Buy error:', error);
      toast.error('Vásárlás sikertelen', {
        id: 'buy',
        description: error.reason || error.message || 'Ismeretlen hiba'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
      <CardHeader className="p-0">
        <div className="relative aspect-square bg-muted">
          {listing.image ? (
            <>
              {!imageLoaded && (
                <Skeleton className="absolute inset-0" />
              )}
              <img
                src={listing.image}
                alt={listing.name || `NFT #${listing.tokenId.toString()}`}
                className={`w-full h-full object-cover transition-opacity ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => setImageLoaded(true)}
              />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
              <Tag className="h-12 w-12 text-primary/50" />
            </div>
          )}
          
          {listing.is1155 && (
            <Badge 
              variant="secondary" 
              className="absolute top-2 right-2"
            >
              x{listing.amount.toString()}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <h3 className="font-semibold truncate">
          {listing.name || `NFT #${listing.tokenId.toString()}`}
        </h3>
        
        <p className="text-sm text-muted-foreground truncate mb-3">
          {listing.description || 'No description'}
        </p>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Ár</p>
            <p className="font-bold text-lg">
              {formatPrice(listing.price)} {paymentSymbol}
            </p>
          </div>
          
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Eladó</p>
            <a
              href={`${ACTIVE_CHAIN.explorerUrl}/address/${listing.seller}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono hover:text-primary transition-colors inline-flex items-center gap-1"
            >
              {listing.seller.slice(0, 6)}...{listing.seller.slice(-4)}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        {isOwnListing ? (
          <Button 
            variant="outline" 
            className="w-full" 
            disabled
          >
            <User className="h-4 w-4 mr-2" />
            Saját listing
          </Button>
        ) : (
          <Button 
            className="w-full" 
            onClick={handleBuy}
            disabled={!isConnected || isLoading}
          >
            {isLoading ? (
              'Feldolgozás...'
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 mr-2" />
                Vásárlás
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default NFTCard;
