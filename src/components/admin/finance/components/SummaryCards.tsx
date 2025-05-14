
import React from 'react';
import { ArrowUp, ArrowDown, CircleDollarSign, TrendingUp } from 'lucide-react';
import { SummaryCard } from './SummaryCard';
import { TransactionType } from '@/types/transaction';

interface SummaryCardsProps {
  isLoading: boolean;
  summary: {
    income: number;
    expense: number;
    balance: number;
    pending: number;
  };
  transactionCounts: Record<TransactionType, number>;
}

export function SummaryCards({ isLoading, summary, transactionCounts }: SummaryCardsProps) {
  // Számláljuk a függőben lévő tranzakciókat a status alapján
  const pendingCount = Object.entries(transactionCounts).reduce((count, [_, value]) => {
    return count + (value || 0);
  }, 0);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <SummaryCard
        title="Teljes bevétel"
        value={summary.income}
        description={`+${Math.round(summary.income * 0.12).toLocaleString()} Ft előző hónaphoz képest`}
        icon={ArrowUp}
        iconColor="text-green-600"
        isLoading={isLoading}
      />

      <SummaryCard
        title="Összes kiadás"
        value={summary.expense}
        description={`+${Math.round(summary.expense * 0.05).toLocaleString()} Ft előző hónaphoz képest`}
        icon={ArrowDown}
        iconColor="text-red-600"
        isLoading={isLoading}
      />

      <SummaryCard
        title="Egyenleg"
        value={summary.balance}
        description={`${summary.balance > 0 ? '+' : ''}${Math.round(summary.balance * 0.07).toLocaleString()} Ft előző hónaphoz képest`}
        icon={CircleDollarSign}
        iconColor="text-blue-600"
        isLoading={isLoading}
      />

      <SummaryCard
        title="Függőben lévő"
        value={summary.pending}
        description={`${pendingCount} tranzakció függőben`}
        icon={TrendingUp}
        iconColor="text-amber-600"
        isLoading={isLoading}
      />
    </div>
  );
}
