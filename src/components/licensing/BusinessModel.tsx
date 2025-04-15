
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings } from "lucide-react";

export function BusinessModel() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Settings className="h-5 w-5 mr-2 text-nexus-secondary" />
          Üzleti modell – hogyan árazd
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="list-disc pl-5 space-y-2">
          <li>Minimum: 200.000 Ft/hó/ügyfél</li>
          <li>Max: akár 10M Ft/év/nagyvállalati partner</li>
          <li>Token-alapú díjazás (pl. 1M token = 1M request = 1M)</li>
        </ul>
      </CardContent>
    </Card>
  );
}
