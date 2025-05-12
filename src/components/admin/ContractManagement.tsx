
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Eye, Download, Filter, Plus, AlertTriangle } from 'lucide-react';

const contracts = [
  { 
    id: "CNT-001", 
    title: "Szolgáltatási szerződés", 
    company: "ABC Kft.", 
    startDate: "2023-01-15", 
    endDate: "2024-01-14", 
    status: "Aktív", 
    value: 1200000 
  },
  { 
    id: "CNT-002", 
    title: "Fejlesztési megállapodás", 
    company: "Tech Solutions Zrt.", 
    startDate: "2023-03-01", 
    endDate: "2023-09-30", 
    status: "Aktív", 
    value: 850000 
  },
  { 
    id: "CNT-003", 
    title: "Licenc megállapodás", 
    company: "Szoftver Hungary Kft.", 
    startDate: "2023-02-01", 
    endDate: "2023-07-31", 
    status: "Lejáró", 
    value: 480000 
  },
  { 
    id: "CNT-004", 
    title: "Partneri szerződés", 
    company: "Partner Solutions Kft.", 
    startDate: "2022-12-01", 
    endDate: "2023-11-30", 
    status: "Aktív", 
    value: 950000 
  },
  { 
    id: "CNT-005", 
    title: "Bérleti szerződés", 
    company: "Iroda Center Zrt.", 
    startDate: "2023-01-01", 
    endDate: "2023-12-31", 
    status: "Aktív", 
    value: 1440000 
  },
];

export function ContractManagement() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <Card className="w-full md:w-1/2">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Szerződések áttekintése</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Aktív szerződések</p>
                <p className="text-2xl font-bold">18</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Lejáró (30 napon belül)</p>
                <p className="text-2xl font-bold text-amber-500">4</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Teljes szerződéses érték</p>
                <p className="text-2xl font-bold">24.8M Ft</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Új szerződés (havi)</p>
                <p className="text-2xl font-bold text-green-600">+3</p>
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
            Új szerződés
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Szerződések kezelése</CardTitle>
          <CardDescription>Az összes aktív és közelgő szerződés áttekintése</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Azonosító</TableHead>
                <TableHead>Cím</TableHead>
                <TableHead>Cég</TableHead>
                <TableHead>Kezdet</TableHead>
                <TableHead>Lejárat</TableHead>
                <TableHead>Állapot</TableHead>
                <TableHead className="text-right">Érték (Ft)</TableHead>
                <TableHead className="text-right">Műveletek</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell className="font-medium">{contract.id}</TableCell>
                  <TableCell>{contract.title}</TableCell>
                  <TableCell>{contract.company}</TableCell>
                  <TableCell>{contract.startDate}</TableCell>
                  <TableCell>{contract.endDate}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {contract.status === 'Lejáró' && 
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                      }
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        contract.status === 'Aktív' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {contract.status}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {contract.value.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <FileText className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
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
