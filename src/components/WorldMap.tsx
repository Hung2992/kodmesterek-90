
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function WorldMap() {
  const [activeRegion, setActiveRegion] = useState<number | null>(null);

  const regions = [
    { id: 1, name: "Észak-Amerika", x: "15%", y: "30%", issues: ["Kiberbiztonság", "AI Szabályozás"] },
    { id: 2, name: "Dél-Amerika", x: "25%", y: "60%", issues: ["Erdőirtás", "Vízellátás"] },
    { id: 3, name: "Európa", x: "45%", y: "28%", issues: ["Energiaválság", "Migráció"] },
    { id: 4, name: "Afrika", x: "45%", y: "50%", issues: ["Élelmezésbiztonság", "Klímaváltozás"] },
    { id: 5, name: "Ázsia", x: "65%", y: "35%", issues: ["Népességnövekedés", "Légszennyezés"] },
    { id: 6, name: "Ausztrália", x: "75%", y: "65%", issues: ["Tüzek", "Biodiverzitás"] },
  ];

  return (
    <Card className="bg-nexus-muted border-nexus-muted relative h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">Globális Helyzet</CardTitle>
          <div className="text-xs text-muted-foreground">Valós idejű adatok</div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative h-64 w-full overflow-hidden">
          {/* Simplified world map using SVG */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[90%] h-[80%] border border-nexus-foreground/10 rounded-full opacity-20"></div>
            <div className="w-[80%] h-[70%] border border-nexus-foreground/10 rounded-full opacity-20"></div>
            <div className="w-[70%] h-[60%] border border-nexus-foreground/10 rounded-full opacity-20"></div>
            <div className="w-[60%] h-[50%] border border-nexus-foreground/10 rounded-full opacity-20"></div>
          </div>
          
          {/* World map representation with a grid */}
          <div className="absolute inset-0 grid grid-cols-20 grid-rows-10">
            {Array(200).fill(0).map((_, i) => (
              <div key={i} className="border border-nexus-foreground/5"></div>
            ))}
          </div>

          {/* Hotspots */}
          {regions.map((region) => (
            <div 
              key={region.id}
              className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 ${
                activeRegion === region.id 
                ? 'animate-pulse-glow z-10' 
                : ''
              }`}
              style={{ 
                left: region.x, 
                top: region.y 
              }}
              onMouseEnter={() => setActiveRegion(region.id)}
              onMouseLeave={() => setActiveRegion(null)}
            >
              <div className="relative">
                <div className={`h-3 w-3 rounded-full ${
                  activeRegion === region.id
                  ? 'bg-nexus-secondary'
                  : 'bg-nexus-primary'
                }`}>
                </div>
                {activeRegion === region.id && (
                  <div className="absolute top-5 left-1/2 transform -translate-x-1/2 bg-nexus/90 border border-nexus-muted rounded-md p-2 min-w-[120px] z-10">
                    <p className="text-xs font-medium">{region.name}</p>
                    <div className="mt-1">
                      {region.issues.map((issue, i) => (
                        <div key={i} className="text-xs text-nexus-foreground/70">{issue}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
