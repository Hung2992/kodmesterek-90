
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Usb, Key, Lock } from "lucide-react";

export function OfflineDevice() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Usb className="h-5 w-5 mr-2 text-nexus-secondary" />
          Offline Validator Device
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="relative p-4 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="flex items-center gap-3 mb-3">
              <Key className="h-5 w-5 text-nexus-secondary" />
              <h4 className="font-medium">Physical License Key</h4>
            </div>
            
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Offline validation capability
              </li>
              <li className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Quantum-secured storage
              </li>
              <li className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Air-gapped systems support
              </li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
