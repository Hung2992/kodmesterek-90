
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTheme } from '@/styles/theme/ThemeProvider';

/**
 * SpacingBox komponens - Egy térköz méret vizuális megjelenítése
 */
const SpacingBox = ({ size, value }: { size: string, value: string }) => (
  <div className="flex flex-col items-center">
    <div className="bg-gray-200 mb-2" style={{ width: value, height: "20px" }}></div>
    <div className="text-sm font-medium">{size}</div>
    <div className="text-xs text-muted-foreground">{value}</div>
  </div>
);

/**
 * SpacingGuide komponens - A design rendszer térköz és elrendezési stílusait megjelenítő komponens
 */
export const SpacingGuide = () => {
  const theme = useTheme();
  const spacing = theme.spacing;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Spacing & Layout</CardTitle>
        <CardDescription>Spacing scale and layout guidelines</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-3">Spacing Scale</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <SpacingBox size="spacing.2" value={spacing[2]} />
              <SpacingBox size="spacing.4" value={spacing[4]} />
              <SpacingBox size="spacing.6" value={spacing[6]} />
              <SpacingBox size="spacing.8" value={spacing[8]} />
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-semibold mb-3">Border Radius</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(theme.borderRadius).slice(0, 4).map(([key, value]) => (
                <div key={key} className="flex flex-col items-center">
                  <div 
                    className="bg-primary w-16 h-16 mb-2" 
                    style={{ borderRadius: value }}
                  ></div>
                  <div className="text-sm font-medium">{key}</div>
                  <div className="text-xs text-muted-foreground">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
