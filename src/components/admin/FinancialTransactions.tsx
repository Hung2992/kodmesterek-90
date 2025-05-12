
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Filter, Plus, FileText, DollarSign } from 'lucide-react';

const transactions = [
  { id: "TRX-001", date: "2023-06-14", description: "Szolgáltatási díj", amount: 250000, type: "Bevétel", status: "Teljesítve" },
  { id: "TRX-002", date: "2023-06-10", description: "Irodabérlet", amount: -120000, type: "Kiadás", status: "Teljesítve" },
  { id: "TRX-003", date: "2023-06-08", description: "Szoftver licenc", amount: -45000, type: "Kiadás", status: "Teljesítve" },
  { id: "TRX-004", date: "2023-06-05", description: "Tanácsadási díj", amount: 180000, type: "Bevétel", status: "Folyamatban" },
  { id: "TRX-005", date: "2023-06-01", description: "Eszközbeszerzés", amount: -78000, type: "Kiadás", status: "Teljesítve" },
];

export function FinancialTransactions() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <Card className="w-full md:w-1/2">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Pénzügyi összesítő</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Bevételek (havi)</p>
                <p className="text-2xl font-bold text-green-600">1,320,000 Ft</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Kiadások (havi)</p>
                <p className="text-2xl font-bold text-red-500">785,000 Ft</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Egyenleg</p>
                <p className="text-2xl font-bold">2,450,000 Ft</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Várakozó kifizetések</p>
                <p className="text-2xl font-bold text-amber-500">320,000 Ft</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="flex flex-wrap gap-2 justify-end">
          <Button className="flex items-center gap-2" variant="outline">
            <Filter className="h-4 w-4" />
            Szűrés
          </Button>
          <Button className="flex items-center gap-2" variant="outline">
            <Download className="h-4 w-4" />
            Exportálás
          </Button>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Új tranzakció
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pénzügyi tranzakciók</CardTitle>
          <CardDescription>Bevételek és kiadások nyomon követése</CardDescription>
        </CardHeader>
        <CardContent>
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
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-medium">{transaction.id}</TableCell>
                  <TableCell>{transaction.date}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell className={`text-right font-medium ${
                    transaction.amount > 0 ? 'text-green-600' : 'text-red-500'
                  }`}>
                    {transaction.amount.toLocaleString()} Ft
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      transaction.type === 'Bevétel' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {transaction.type}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      transaction.status === 'Teljesítve' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {transaction.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="sm">
                      <FileText className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <DollarSign className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
