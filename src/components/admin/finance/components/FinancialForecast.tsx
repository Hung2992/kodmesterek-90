
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface FinancialForecastProps {
  isLoading: boolean;
  summary: {
    income: number;
    expense: number;
    balance: number;
    pending: number;
  };
}

export function FinancialForecast({ isLoading, summary }: FinancialForecastProps) {
  const expectedIncome = Math.round(summary.income * 1.05);
  const expectedExpense = Math.round(summary.expense * 0.9);
  const expectedBalance = expectedIncome - expectedExpense;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pénzügyi előrejelzés</CardTitle>
        <CardDescription>Várható bevétel és kiadás a következő 30 napra</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-60 w-full" />
        ) : (
          <div className="space-y-8">
            <div>
              <div className="flex items-center justify-between">
                <div className="text-sm">Várható bevétel</div>
                <div className="text-right text-sm font-medium">{expectedIncome.toLocaleString()} Ft</div>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
                <div className="h-2 rounded-full bg-green-500" style={{ width: '65%' }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <div className="text-sm">Várható kiadás</div>
                <div className="text-right text-sm font-medium">{expectedExpense.toLocaleString()} Ft</div>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
                <div className="h-2 rounded-full bg-red-500" style={{ width: '40%' }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <div className="text-sm">Várható egyenleg</div>
                <div className="text-right text-sm font-medium">
                  {expectedBalance.toLocaleString()} Ft
                </div>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
                <div className="h-2 rounded-full bg-blue-500" style={{ width: '75%' }} />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
