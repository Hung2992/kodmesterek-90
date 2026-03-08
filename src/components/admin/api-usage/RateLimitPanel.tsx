import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle } from 'lucide-react';

export const RateLimitPanel = () => {
  const { data: rateLimits } = useQuery({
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
            <p className="text-2xl font-bold text-primary">
              {rateLimits?.reduce((s, r) => s + (r.request_count || 0), 0) || 0}
            </p>
            <p className="text-sm text-muted-foreground">Összes kérés</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">
              {new Set(rateLimits?.map(r => r.action)).size || 0}
            </p>
            <p className="text-sm text-muted-foreground">Egyedi akciók</p>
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
                  <TableHead>Azonosító</TableHead>
                  <TableHead>Akció</TableHead>
                  <TableHead>Kérések</TableHead>
                  <TableHead>Státusz</TableHead>
                  <TableHead>Időpont</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rateLimits.slice(0, 20).map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.identifier}</TableCell>
                    <TableCell>{r.action}</TableCell>
                    <TableCell>{r.request_count}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="gap-1">
                        <CheckCircle className="h-3 w-3" /> OK
                      </Badge>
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
