
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe, ArrowRight } from "lucide-react";

export function TokenFlow() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Globe className="h-5 w-5 mr-2 text-nexus-secondary" />
          Token Flow System
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-2 bg-amber-50 rounded-lg">
            <div className="font-medium">LovableCoin (LOV)</div>
            <ArrowRight className="h-4 w-4" />
            <div className="text-sm">Internal ecosystem</div>
          </div>
          
          <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
            <div className="font-medium">QuantumCredit (QCX)</div>
            <ArrowRight className="h-4 w-4" />
            <div className="text-sm">Government & Partners</div>
          </div>
          
          <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
            <div className="font-medium">TokenBridge</div>
            <ArrowRight className="h-4 w-4" />
            <div className="text-sm">FIAT conversion</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
