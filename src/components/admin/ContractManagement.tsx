
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Eye, Download, Filter, Plus, AlertTriangle } from 'lucide-react';

const contracts = [
  { 
    id: "CNT-2026-001", 
    title: "Enterprise Platform Szerződés", 
    company: "QCX Finance Zrt.", 
    startDate: "2025-06-01", 
    endDate: "2027-05-31", 
    status: "Aktív", 
    value: 48500000 
  },
  { 
    id: "CNT-2026-002", 
    title: "Blockchain Infrastruktúra", 
    company: "Web3 Solutions Kft.", 
    startDate: "2025-09-15", 
    endDate: "2026-09-14", 
    status: "Aktív", 
    value: 24800000 
  },
  { 
    id: "CNT-2026-003", 
    title: "NFT Marketplace Licenc", 
    company: "Digital Assets Hungary Zrt.", 
    startDate: "2025-11-01", 
    endDate: "2026-02-28", 
    status: "Lejáró", 
    value: 12500000 
  },
  { 
    id: "CNT-2026-004", 
    title: "DAO Governance Partnerség", 
    company: "Decentralized Tech Kft.", 
    startDate: "2025-08-01", 
    endDate: "2026-07-31", 
    status: "Aktív", 
    value: 18900000 
  },
  { 
    id: "CNT-2026-005", 
    title: "Quantum Security Audit", 
    company: "CyberShield Europe Zrt.", 
    startDate: "2026-01-01", 
    endDate: "2026-12-31", 
    status: "Aktív", 
    value: 35200000 
  },
  { 
    id: "CNT-2026-006", 
    title: "Staking Platform Integráció", 
    company: "DeFi Connect Kft.", 
    startDate: "2025-12-01", 
    endDate: "2026-03-31", 
    status: "Lejáró", 
    value: 8700000 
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
                <p className="text-sm text-muted-foreground">Aktív szerződések (2026)</p>
                <p className="text-2xl font-bold">204</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Lejáró (2026 Q1)</p>
                <p className="text-2xl font-bold text-amber-500">9</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Teljes szerződéses érték</p>
                <p className="text-2xl font-bold">148.6M Ft</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Új szerződés (2026 Jan)</p>
                <p className="text-2xl font-bold text-green-600">+12</p>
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
