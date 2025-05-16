
import React, { useRef, useEffect, useState } from 'react';
import { FixedSizeList as List } from 'react-window';
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Transaction } from '@/types/transaction';
import { TransactionTableRow } from './TransactionTableRow';

interface VirtualizedTransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
  onDeleteTransaction: (id: string) => Promise<void>;
  deleteStatus?: 'idle' | 'loading' | 'success' | 'error';
}

export function VirtualizedTransactionList({ 
  transactions, 
  isLoading, 
  onDeleteTransaction,
  deleteStatus = 'idle' 
}: VirtualizedTransactionListProps) {
  const [height, setHeight] = useState(400);
  const [width, setWidth] = useState(0);
  const tableRef = useRef<HTMLDivElement>(null);

  // Komponens méretének mérése, hogy a lista méretét megfelelően állítsuk be
  useEffect(() => {
    const updateDimensions = () => {
      if (tableRef.current) {
        setWidth(tableRef.current.offsetWidth);
        // Számított magasság - max 10 elem látható, de legalább 400px
        const calculatedHeight = Math.min(
          Math.max(window.innerHeight * 0.6, 400),
          transactions.length * 60 // Egy sor kb. 60px magas
        );
        setHeight(calculatedHeight);
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [transactions.length]);

  // Betöltési állapot
  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    );
  }

  // Ha nincs tranzakció
  if (transactions.length === 0) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Azonosító</TableHead>
            <TableHead>Dátum</TableHead>
            <TableHead>Leírás</TableHead>
            <TableHead className="text-right">Összeg</TableHead>
            <TableHead>Típus</TableHead>
            <TableHead>Állapot</TableHead>
            <TableHead className="text-right">Műveletek</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <td colSpan={7} className="h-24 text-center">
              Nincsenek tranzakciók
            </td>
          </TableRow>
        </TableBody>
      </Table>
    );
  }

  // Egy sor renderelése
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const transaction = transactions[index];
    return (
      <div style={style}>
        <TransactionTableRow 
          key={transaction.id} 
          transaction={transaction} 
          onDelete={onDeleteTransaction}
          deleteStatus={deleteStatus} 
        />
      </div>
    );
  };

  return (
    <div ref={tableRef} className="w-full">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Azonosító</TableHead>
            <TableHead>Dátum</TableHead>
            <TableHead>Leírás</TableHead>
            <TableHead className="text-right">Összeg</TableHead>
            <TableHead>Típus</TableHead>
            <TableHead>Állapot</TableHead>
            <TableHead className="text-right">Műveletek</TableHead>
          </TableRow>
        </TableHeader>
      </Table>
      
      <div className="max-w-full overflow-auto">
        <List
          height={height}
          width={width || '100%'}
          itemCount={transactions.length}
          itemSize={60} // Egy sor becsült magassága
        >
          {Row}
        </List>
      </div>
    </div>
  );
}
