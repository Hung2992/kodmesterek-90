
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Inbox } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function TokenStatus() {
  const { user } = useAuth();

  const { data: txs, isLoading } = useQuery({
    queryKey: ['token-status-txs', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('financial_transactions')
        .select('type, amount, status, created_at, description')
        .order('created_at', { ascending: false })
        .limit(10);
      return data ?? [];
    },
    enabled: !!user,
  });

  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">Token Státusz</CardTitle>
          <Shield className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Betöltés...</p>
        ) : !txs || txs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Inbox className="h-8 w-8 mb-2 opacity-40" />
            <p className="text-sm">Nincs tranzakció</p>
          </div>
        ) : (
          <div className="space-y-3">
            {txs.map((tx, i) => (
              <div key={i} className="flex items-center justify-between text-sm border-b border-nexus-muted pb-2 last:border-0">
                <div>
                  <p className="font-medium">{tx.description || tx.type}</p>
                  <p className="text-xs text-muted-foreground">{new Date(tx.created_at).toLocaleDateString('hu-HU')}</p>
                </div>
                <span className={tx.type === 'income' ? 'text-green-500' : 'text-red-500'}>
                  {tx.type === 'income' ? '+' : '-'}{Number(tx.amount).toLocaleString('hu-HU')}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
