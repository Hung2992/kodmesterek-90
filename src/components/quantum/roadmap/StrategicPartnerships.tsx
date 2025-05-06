
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

export function StrategicPartnerships() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Users className="h-5 w-5 mr-2 text-nexus-secondary" />
          Stratégiai Partnerségek
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border p-4 rounded-lg">
            <h3 className="font-medium mb-2">Akadémiai Szféra</h3>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li>Kvantuminformatikai kutatóközpontok</li>
              <li>Kriptográfiai műhelyek</li>
              <li>AI biztonsági laboratóriumok</li>
            </ul>
          </div>
          
          <div className="border p-4 rounded-lg">
            <h3 className="font-medium mb-2">Ipari Partnerek</h3>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li>Fintech cégek és bankok</li>
              <li>Telekommunikációs vállalatok</li>
              <li>Védelmi ipari szereplők</li>
            </ul>
          </div>
          
          <div className="border p-4 rounded-lg">
            <h3 className="font-medium mb-2">Kormányzati Kapcsolatok</h3>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li>Kibervédelmi ügynökségek</li>
              <li>Kritikus infrastruktúra biztonsági szervek</li>
              <li>Nemzeti adatvédelmi hatóságok</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
