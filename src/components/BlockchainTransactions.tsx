
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Inbox } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function BlockchainTransactions() {
  const { data: txs, isLoading } = useQuery({
    queryKey: ['blockchain-transactions'],
    queryFn: async () => {
      const { data } = await supabase
        .from('financial_transactions')
        .select('id, type, amount, status, created_at, description, method, currency')
        .order('created_at', { ascending: false })
        .limit(20);
      return data ?? [];
    },
  });

  return (
    <Card className="bg-nexus-muted border-nexus-muted">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">Tranzakciók</CardTitle>
          <Database className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground py-4">Betöltés...</p>
        ) : !txs || txs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Inbox className="h-10 w-10 mb-2 opacity-40" />
            <p className="text-sm">Nincs tranzakció az adatbázisban</p>
          </div>
        ) : (
          <div className="space-y-3">
            {txs.map(tx => (
              <div key={tx.id} className="flex items-center justify-between text-sm border-b border-nexus-muted pb-2 last:border-0">
                <div>
                  <p className="font-medium">{tx.description || tx.type}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(tx.created_at).toLocaleString('hu-HU')} · {tx.method ?? ''} · {tx.status}
                  </p>
                </div>
                <span className={tx.type === 'income' || tx.type === 'deposit' ? 'text-green-500 font-mono' : 'text-red-500 font-mono'}>
                  {tx.type === 'income' || tx.type === 'deposit' ? '+' : '-'}
                  {Number(tx.amount).toLocaleString('hu-HU')} {tx.currency ?? 'HUF'}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
