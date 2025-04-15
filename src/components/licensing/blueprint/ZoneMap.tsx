
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { City, Shield, Laptop, Globe } from "lucide-react";

export function ZoneMap() {
  return (
    <Card className="relative overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <City className="h-5 w-5 mr-2 text-nexus-secondary" />
          License City Zones
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-100 p-4 rounded-lg border border-green-200">
            <h3 className="font-semibold flex items-center">
              <Shield className="h-4 w-4 mr-2 text-green-600" />
              GreenCore
            </h3>
            <p className="text-sm mt-2">Nature + Tech Zone</p>
            <ul className="text-xs mt-2 space-y-1 list-disc pl-4">
              <li>AI Biofarms</li>
              <li>Eco Energy</li>
              <li>Quantum Cells</li>
            </ul>
          </div>
          
          <div className="bg-blue-100 p-4 rounded-lg border border-blue-200">
            <h3 className="font-semibold flex items-center">
              <Laptop className="h-4 w-4 mr-2 text-blue-600" />
              BlueCore
            </h3>
            <p className="text-sm mt-2">Health + AI Zone</p>
            <ul className="text-xs mt-2 space-y-1 list-disc pl-4">
              <li>Diagnostics</li>
              <li>Digital Twins</li>
              <li>Gen Research</li>
            </ul>
          </div>
          
          <div className="bg-purple-100 p-4 rounded-lg border border-purple-200">
            <h3 className="font-semibold flex items-center">
              <Globe className="h-4 w-4 mr-2 text-purple-600" />
              BlackCore
            </h3>
            <p className="text-sm mt-2">Space + Defense</p>
            <ul className="text-xs mt-2 space-y-1 list-disc pl-4">
              <li>Space Monitor</li>
              <li>Global Defense</li>
              <li>Quantum Net</li>
            </ul>
          </div>
          
          <div className="bg-gray-100 p-4 rounded-lg border border-gray-200">
            <h3 className="font-semibold flex items-center">
              <Shield className="h-4 w-4 mr-2 text-gray-600" />
              ShadowCore
            </h3>
            <p className="text-sm mt-2">Secret AI Center</p>
            <ul className="text-xs mt-2 space-y-1 list-disc pl-4">
              <li>AI Control</li>
              <li>Deep Security</li>
              <li>System Core</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
