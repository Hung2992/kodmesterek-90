
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Key } from "lucide-react";

export function LicenseTypes() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Key className="h-5 w-5 mr-2 text-nexus-secondary" />
          Licensztípusok
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="text-left p-2 border-b">Típus</th>
                <th className="text-left p-2 border-b">Használati jog</th>
                <th className="text-left p-2 border-b">Kód hozzáférés</th>
                <th className="text-left p-2 border-b">Ár</th>
                <th className="text-left p-2 border-b">Célközönség</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border-b"><Badge className="bg-blue-500">Basic License</Badge></td>
                <td className="p-2 border-b">Csak használat</td>
                <td className="p-2 border-b">Nincs</td>
                <td className="p-2 border-b">200.000 Ft/hó</td>
                <td className="p-2 border-b">KKV-k</td>
              </tr>
              <tr>
                <td className="p-2 border-b"><Badge className="bg-green-500">Pro License</Badge></td>
                <td className="p-2 border-b">Használat + testreszabás</td>
                <td className="p-2 border-b">Részleges hozzáférés</td>
                <td className="p-2 border-b">500.000 Ft/hó</td>
                <td className="p-2 border-b">Fejlesztők</td>
              </tr>
              <tr>
                <td className="p-2 border-b"><Badge className="bg-purple-500">Enterprise License</Badge></td>
                <td className="p-2 border-b">Full access + SLA</td>
                <td className="p-2 border-b">Teljes hozzáférés, de zárt repo</td>
                <td className="p-2 border-b">1.5-3M Ft/hó</td>
                <td className="p-2 border-b">Nagyvállalatok</td>
              </tr>
              <tr>
                <td className="p-2 border-b"><Badge className="bg-amber-500">Exclusive License</Badge></td>
                <td className="p-2 border-b">Egyedi partneri licensz</td>
                <td className="p-2 border-b">Lokális telepítés, NDA, külön deal</td>
                <td className="p-2 border-b">Tárgyalás szerint</td>
                <td className="p-2 border-b">Kiemelt partnerek</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
