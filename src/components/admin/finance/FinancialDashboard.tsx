
import React, { useState, useEffect } from 'react';
import { SummaryCards } from './components/SummaryCards';
import { FinancialChart } from './components/FinancialChart';
import { TransactionAnalysis } from './components/TransactionAnalysis';
import { FinancialForecast } from './components/FinancialForecast';
import TransactionService from '@/services/transactionService';
import { TransactionType } from '@/types/transaction';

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
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    income: 0,
    expense: 0,
    balance: 0,
    pending: 0
  });
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await TransactionService.getAll();
        setTransactions(data);
        setSummary(TransactionService.getSummary());
        setChartData(generateChartData(data, period));
      } catch (error) {
        console.error("Hiba a tranzakciók betöltésekor:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [period]);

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
        isLoading={isLoading} 
        summary={summary} 
        transactionCounts={transactionCounts} 
      />

      {/* Diagram szekció */}
      <FinancialChart 
        isLoading={isLoading} 
        chartData={chartData} 
        period={period} 
        onPeriodChange={handlePeriodChange} 
      />

      {/* Tranzakció analízis és előrejelzés */}
      <div className="grid gap-4 md:grid-cols-2">
        <TransactionAnalysis 
          isLoading={isLoading} 
          transactionCounts={transactionCounts} 
          transactions={transactions} 
        />
        
        <FinancialForecast 
          isLoading={isLoading} 
          summary={summary} 
        />
      </div>
    </div>
  );
}
