
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function TokenStatus() {
  return (
    <Card className="bg-nexus-muted border-nexus-muted">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">
            Nexus Token Státusz
          </CardTitle>
          <div className="text-sm font-mono text-nexus-accent">12,540<span className="text-nexus-secondary ml-1">τ</span></div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs">Projektek finanszírozása</div>
              <div className="text-xs font-medium">65%</div>
            </div>
            <Progress value={65} className="h-1" />
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs">Jutalmak</div>
              <div className="text-xs font-medium">23%</div>
            </div>
            <Progress value={23} className="h-1" />
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs">Tartalék</div>
              <div className="text-xs font-medium">12%</div>
            </div>
            <Progress value={12} className="h-1" />
          </div>
          
          <div className="pt-2 grid grid-cols-2 gap-2">
            <button className="text-center px-3 py-1.5 text-xs bg-nexus-muted hover:bg-nexus/80 border border-nexus-muted rounded-md">
              Token Küldés
            </button>
            <button className="text-center px-3 py-1.5 text-xs text-white bg-nexus-primary hover:bg-nexus-primary/90 rounded-md">
              Váltás
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
