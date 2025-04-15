
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { City, Cpu, Key, Shield, Token } from "lucide-react";
import { ZoneMap } from './ZoneMap';
import { TokenFlow } from './TokenFlow';
import { ValidatorNetwork } from './ValidatorNetwork';
import { OfflineDevice } from './OfflineDevice';

export function LicenseBlueprint() {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Lovable License Blueprint</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ZoneMap />
        <TokenFlow />
        <ValidatorNetwork />
        <OfflineDevice />
      </div>
    </>
  );
}
