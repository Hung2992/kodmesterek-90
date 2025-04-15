
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, Shield } from "lucide-react";

export function TechnicalProtection() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Lock className="h-5 w-5 mr-2 text-nexus-secondary" />
            Technikai védelem
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li>Digitális vízjelek a forráskódban</li>
            <li>API kulcs metaadatok alapján visszakövethető használat</li>
            <li>Kvantum-logika titkosítva (csak akkor működik, ha nálad validál)</li>
            <li>Offline ellenőrző modul (verifikálja a licensz érvényességét)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
