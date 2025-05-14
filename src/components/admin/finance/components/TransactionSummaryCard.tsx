
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TransactionSummaryCardProps {
  summary: {
    income: number;
    expense: number;
    balance: number;
    pending: number;
  };
}

export function TransactionSummaryCard({ summary }: TransactionSummaryCardProps) {
  return (
    <Card className="w-full md:w-1/2">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Pénzügyi összesítő</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Bevételek (havi)</p>
            <p className="text-2xl font-bold text-green-600">{summary.income.toLocaleString()} Ft</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Kiadások (havi)</p>
            <p className="text-2xl font-bold text-red-500">{summary.expense.toLocaleString()} Ft</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Egyenleg</p>
            <p className="text-2xl font-bold">{summary.balance.toLocaleString()} Ft</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Várakozó kifizetések</p>
            <p className="text-2xl font-bold text-amber-500">{summary.pending.toLocaleString()} Ft</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
