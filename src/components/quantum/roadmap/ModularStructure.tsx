
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu } from "lucide-react";

export function ModularStructure() {
  return (
    <Card className="mb-6">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Cpu className="h-5 w-5 mr-2 text-nexus-secondary" />
          Moduláris Felépítés
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="text-left p-2 border-b">Modul neve</th>
                <th className="text-left p-2 border-b">Rövid leírás</th>
                <th className="text-left p-2 border-b">Monetizációs lehetőség</th>
                <th className="text-left p-2 border-b">Várható indulás</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border-b font-medium">QBankShield</td>
                <td className="p-2 border-b">Kvantum-rezisztens titkosítás pénzügyi adatokhoz</td>
                <td className="p-2 border-b">Licensz bankoknak / fintechnek</td>
                <td className="p-2 border-b">2024 Q1</td>
              </tr>
              <tr>
                <td className="p-2 border-b font-medium">QBlueComm</td>
                <td className="p-2 border-b">Kvantum Bluetooth alternatíva ultra-biztonságos kommunikációhoz</td>
                <td className="p-2 border-b">Patent, OEM, B2G</td>
                <td className="p-2 border-b">2024 Q3</td>
              </tr>
              <tr>
                <td className="p-2 border-b font-medium">Q-DisasterAI</td>
                <td className="p-2 border-b">Kvantum-AI vészhelyzetkezelés / prediktív rendszer</td>
                <td className="p-2 border-b">EU grant, Gov pilot</td>
                <td className="p-2 border-b">2024 Q4</td>
              </tr>
              <tr>
                <td className="p-2 border-b font-medium">QPoliceMind</td>
                <td className="p-2 border-b">Bűnüldöző szerveknek kvantum-alapú döntéshozó asszisztens</td>
                <td className="p-2 border-b">State funding, Gov deal</td>
                <td className="p-2 border-b">2025 Q1</td>
              </tr>
              <tr>
                <td className="p-2 border-b font-medium">QCryptID</td>
                <td className="p-2 border-b">Decentralizált kvantum ID és hozzáférés-kezelés</td>
                <td className="p-2 border-b">Web3 integráció, licensz</td>
                <td className="p-2 border-b">2025 Q2</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
