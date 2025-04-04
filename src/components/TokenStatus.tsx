
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Circle } from "lucide-react";

export function TokenStatus() {
  const allocations = [
    { name: "Projektek finanszírozása", percentage: 65, color: "bg-nexus-primary" },
    { name: "Jutalmak", percentage: 23, color: "bg-nexus-secondary" },
    { name: "Tartalék", percentage: 12, color: "bg-nexus-accent" },
  ];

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
        <div className="flex justify-center space-x-6 mb-4">
          {allocations.map((allocation, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="relative mb-2">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="transparent"
                    className="text-nexus-muted/20"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 26}`}
                    strokeDashoffset={`${2 * Math.PI * 26 * (1 - allocation.percentage / 100)}`}
                    className={allocation.color.replace('bg-', 'text-')}
                  />
                </svg>
                <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs font-medium">
                  {allocation.percentage}%
                </span>
              </div>
              <div className="text-xs text-center">{allocation.name}</div>
            </div>
          ))}
        </div>
        
        <div className="pt-2 grid grid-cols-2 gap-2">
          <button className="text-center px-3 py-1.5 text-xs bg-nexus-muted hover:bg-nexus/80 border border-nexus-muted rounded-md">
            Token Küldés
          </button>
          <button className="text-center px-3 py-1.5 text-xs text-white bg-nexus-primary hover:bg-nexus-primary/90 rounded-md">
            Váltás
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
