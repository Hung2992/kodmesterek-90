
import React, { useState, useEffect } from 'react';
import { SummaryCards } from './components/SummaryCards';
import { FinancialChart } from './components/FinancialChart';
import { TransactionAnalysis } from './components/TransactionAnalysis';
import { FinancialForecast } from './components/FinancialForecast';
import { TransactionType } from '@/types/transaction';
import { useTransactionStore } from '@/store/useTransactionStore';

// Dátumok formázása a diagramokhoz
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return `${date.getMonth() + 1}/${date.getDate()}`;
};

// Diagram adatok generálása a tranzakciókból
const generateChartData = (transactions: any[], period: 'daily' | 'weekly' | 'monthly') => {
  // A példában csak csoportosítjuk a meglévő adatokat
  // Valós alkalmazásban itt szűrni kellene a dátumtartomány szerint
  
  const groupedData: Record<string, { date: string, income: number, expense: number }> = {};
  
  transactions.forEach(transaction => {
    const date = transaction.timestamp.split('T')[0];
    if (!groupedData[date]) {
      groupedData[date] = { date, income: 0, expense: 0 };
    }
    
    if (transaction.type === 'income' || transaction.type === 'deposit') {
      groupedData[date].income += transaction.amount;
    } else if (transaction.type === 'expense' || transaction.type === 'withdrawal') {
      groupedData[date].expense += transaction.amount;
    }
  });
  
  return Object.values(groupedData).map(item => ({
    ...item,
    date: formatDate(item.date)
  }));
};

export function FinancialDashboard() {
  const { 
    transactions, 
    isLoading, 
    status,
    summary, 
    fetchTransactions 
  } = useTransactionStore();
  
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [chartData, setChartData] = useState<any[]>([]);

  // Betöltés optimalizálva
  useEffect(() => {
    if (transactions.length === 0 && status.fetch !== 'loading') {
      fetchTransactions();
    }
  }, [transactions.length, status.fetch, fetchTransactions]);

  useEffect(() => {
    setChartData(generateChartData(transactions, period));
  }, [transactions, period]);

  const handlePeriodChange = (value: string) => {
    setPeriod(value as 'daily' | 'weekly' | 'monthly');
  };

  // Tranzakciótípusok számának kiszámítása
  const transactionCounts = transactions.reduce((acc, transaction) => {
    const type = transaction.type as TransactionType;
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<TransactionType, number>);

  return (
    <div className="space-y-6">
      {/* Összefoglaló kártyák */}
      <SummaryCards 
        isLoading={isLoading || status.fetch === 'loading'} 
        summary={summary} 
        transactionCounts={transactionCounts} 
      />

      {/* Diagram szekció */}
      <FinancialChart 
        isLoading={isLoading || status.fetch === 'loading'} 
        chartData={chartData} 
        period={period} 
        onPeriodChange={handlePeriodChange} 
      />

      {/* Tranzakció analízis és előrejelzés */}
      <div className="grid gap-4 md:grid-cols-2">
        <TransactionAnalysis 
          isLoading={isLoading || status.fetch === 'loading'} 
          transactionCounts={transactionCounts} 
          transactions={transactions} 
        />
        
        <FinancialForecast 
          isLoading={isLoading || status.fetch === 'loading'} 
          summary={summary} 
        />
      </div>
    </div>
  );
}
