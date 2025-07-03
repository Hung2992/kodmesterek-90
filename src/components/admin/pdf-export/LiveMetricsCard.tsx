
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Clock, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { useMetrics } from '@/hooks/useMetrics';

export const LiveMetricsCard = () => {
  const { 
    metrics, 
    isLoading: metricsLoading, 
    isError: metricsError, 
    isLive,
    forceRefreshMetrics
  } = useMetrics({ 
    refetchInterval: 5 * 60 * 1000 
  });

  const handleRefreshMetrics = async () => {
    await forceRefreshMetrics();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          📊 Élő Üzleti Metrikák
          <div className="flex items-center gap-2">
            {isLive ? (
              <>
                <Wifi className="w-4 h-4 text-green-500" />
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  LIVE
                </Badge>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-orange-500" />
                <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                  FALLBACK
                </Badge>
              </>
            )}
          </div>
        </CardTitle>
        <Button 
          onClick={handleRefreshMetrics}
          variant="outline" 
          size="sm"
          disabled={metricsLoading}
          className="flex items-center gap-2"
        >
          {metricsLoading ? (
            <Clock className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          Frissítés
        </Button>
      </CardHeader>
      <CardContent>
        {metricsLoading ? (
          <div className="text-center py-8">
            <Clock className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
            <p className="text-muted-foreground">Metrikák betöltése...</p>
          </div>
        ) : metricsError ? (
          <div className="text-center py-8">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-500" />
            <p className="text-muted-foreground mb-4">Hiba a metrikák betöltésében</p>
            <Button onClick={handleRefreshMetrics} variant="outline" size="sm">
              Újrapróbálás
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Object.entries(metrics)
              .filter(([key]) => !key.startsWith('_')) // Filter out internal fields
              .map(([key, value]) => (
              <div key={key} className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                <div className="text-xs font-bold uppercase text-gray-600 mb-1">
                  {key.replace(/_/g, ' ')}
                </div>
                <div className="text-lg font-bold text-blue-700">
                  {String(value)}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Data source indicator */}
        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            {isLive ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            Adatforrás: {isLive ? 'Élő API' : 'Fallback'}
          </div>
          {metrics._warning && (
            <div className="flex items-center gap-1 text-orange-600">
              <AlertCircle className="w-3 h-3" />
              {metrics._warning}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
