
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TransactionType } from '@/types/transaction';

interface TransactionAnalysisProps {
  isLoading: boolean;
  transactionCounts: Record<TransactionType, number>;
  transactions: any[];
}

export function TransactionAnalysis({ isLoading, transactionCounts, transactions }: TransactionAnalysisProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tranzakció típusok</CardTitle>
        <CardDescription>Tranzakciók kategóriák szerinti eloszlása</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-60 w-full" />
        ) : (
          <div className="space-y-4">
            {Object.entries(transactionCounts).map(([type, count]) => (
              <div key={type} className="flex items-center">
                <div className="w-1/3 text-sm">{type === 'income' ? 'Bevétel' : 
                                               type === 'expense' ? 'Kiadás' : 
                                               type === 'withdrawal' ? 'Kivét' : 
                                               type === 'pending' ? 'Függőben' : 'Befizetés'}</div>
                <div className="w-2/3 flex-1">
                  <div className="flex h-2 items-center">
                    <div
                      className={`h-2 rounded ${type === 'income' || type === 'deposit' ? 
                        'bg-green-500' : type === 'pending' ? 
                        'bg-amber-500' : 'bg-red-500'}`}
                      style={{ width: `${(count / transactions.length) * 100}%` }}
                    />
                    <span className="ml-2 text-xs font-medium">{count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
