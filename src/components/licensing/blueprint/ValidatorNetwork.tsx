
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Check, Shield } from "lucide-react";

export function ValidatorNetwork() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Users className="h-5 w-5 mr-2 text-nexus-secondary" />
          AI-Assisted Validator Network
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
            <Check className="h-5 w-5 text-green-600" />
            <div>
              <h4 className="font-medium">Community Validators</h4>
              <p className="text-sm text-muted-foreground">Earn tokens by validating code and systems</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
            <Shield className="h-5 w-5 text-blue-600" />
            <div>
              <h4 className="font-medium">Self-Regulating System</h4>
              <p className="text-sm text-muted-foreground">Automated checks + human oversight</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
