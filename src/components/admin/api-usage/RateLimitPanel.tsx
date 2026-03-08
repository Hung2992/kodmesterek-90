import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertTriangle, CheckCircle } from 'lucide-react';

export const RateLimitPanel = () => {
  const { data: rateLimits, isLoading } = useQuery({
    queryKey: ['rate-limits'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rate_limit_tracker')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data || [];
    },
    refetchInterval: 30000,
  });

  const throttledCount = rateLimits?.filter(r => r.is_throttled).length || 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{rateLimits?.length || 0}</p>
            <p className="text-sm text-muted-foreground">Nyomon követett endpointok</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className={`text-2xl font-bold ${throttledCount > 0 ? 'text-destructive' : 'text-green-500'}`}>
              {throttledCount}
            </p>
            <p className="text-sm text-muted-foreground">Throttled</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">
              {rateLimits?.reduce((s, r) => s + (r.request_count || 0), 0) || 0}
            </p>
            <p className="text-sm text-muted-foreground">Összes kérés</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Rate Limit Log</CardTitle>
        </CardHeader>
        <CardContent>
          {!rateLimits?.length ? (
            <p className="text-muted-foreground text-sm text-center py-4">Nincs rate limit adat</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>Kérések</TableHead>
                  <TableHead>Limit</TableHead>
                  <TableHead>Státusz</TableHead>
                  <TableHead>Időpont</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rateLimits.slice(0, 20).map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.endpoint}</TableCell>
                    <TableCell>{r.request_count}</TableCell>
                    <TableCell>{r.limit_threshold}</TableCell>
                    <TableCell>
                      {r.is_throttled ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="h-3 w-3" /> Throttled
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <CheckCircle className="h-3 w-3" /> OK
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(r.created_at).toLocaleString('hu-HU')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
