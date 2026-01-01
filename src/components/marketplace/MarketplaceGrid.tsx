import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { NFTCard } from './NFTCard';
import { getListings, Listing, isMarketplaceDeployed } from '@/lib/web3/marketplace';
import { RefreshCw, Package, AlertCircle } from 'lucide-react';

interface MarketplaceGridProps {
  onRefresh?: () => void;
}

export const MarketplaceGrid: React.FC<MarketplaceGridProps> = ({ onRefresh }) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = async () => {
    if (!isMarketplaceDeployed()) {
      setError('Marketplace még nincs deployolva');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const data = await getListings(0, 50);
      setListings(data);
    } catch (err: any) {
      console.error('Error fetching listings:', err);
      setError(err.message || 'Nem sikerült betölteni a listákat');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleRefresh = () => {
    fetchListings();
    onRefresh?.();
  };

  if (error) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <AlertCircle className="h-12 w-12 mx-auto text-amber-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Demo Mód</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Badge variant="outline">
            A marketplace contract deployolás után elérhető lesz
          </Badge>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-primary" />
          <span className="font-medium">
            {listings.length} aktív listing
          </span>
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Frissítés
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="aspect-square" />
              <div className="p-4 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <div className="flex justify-between">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-16" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nincs aktív listing</h3>
            <p className="text-muted-foreground">
              Legyél az első, aki listáz egy NFT-t!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {listings.map((listing) => (
            <NFTCard 
              key={listing.id} 
              listing={listing} 
              onPurchased={handleRefresh}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MarketplaceGrid;
