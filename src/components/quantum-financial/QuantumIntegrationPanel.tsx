import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Cpu, Lock, Activity, AlertTriangle, FileCheck, Globe, TrendingUp } from "lucide-react";
import { quantumModules } from "@/data/financial-institutions-data";

const iconMap: Record<string, React.ElementType> = {
  Shield,
  Activity,
  AlertTriangle,
  FileCheck,
  Globe,
  TrendingUp
};

export function QuantumIntegrationPanel() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Cpu className="h-5 w-5 mr-2 text-purple-600" />
            QuantumCreditX Engine
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <Badge className="bg-green-500">Active</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Institutions Connected</span>
                <span className="text-sm font-mono">19</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Quantum Jobs/Day</span>
                <span className="text-sm font-mono">1.2M+</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Avg Response Time</span>
                <span className="text-sm font-mono">42ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Success Rate</span>
                <span className="text-sm font-mono">99.97%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Security Level</span>
                <Badge className="bg-purple-600">
                  <Lock className="h-3 w-3 mr-1" />
                  Quantum-Resistant
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Active Quantum Modules</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {quantumModules.map((module) => {
              const Icon = iconMap[module.icon] || Activity;
              return (
                <div key={module.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-accent transition-colors">
                  <div className="p-2 rounded-lg bg-purple-600/10">
                    <Icon className="h-4 w-4 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium mb-1">{module.name}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">{module.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center">
            <Shield className="h-5 w-5 mr-2 text-red-600" />
            ShadowLayer Security Integration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 border rounded">
              <span className="text-sm">Zero-Trust Architecture</span>
              <Badge className="bg-green-500">Active</Badge>
            </div>
            <div className="flex items-center justify-between p-2 border rounded">
              <span className="text-sm">AES-256 + Quantum-Resistant Encryption</span>
              <Badge className="bg-green-500">Active</Badge>
            </div>
            <div className="flex items-center justify-between p-2 border rounded">
              <span className="text-sm">Multi-Factor Authentication</span>
              <Badge className="bg-green-500">Active</Badge>
            </div>
            <div className="flex items-center justify-between p-2 border rounded">
              <span className="text-sm">Blockchain Audit Trail</span>
              <Badge className="bg-green-500">Active</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
