
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTheme } from '@/styles/theme/ThemeProvider';

/**
 * ColorBox komponens - Egy színminta megjelenítése a színpalettán
 */
const ColorBox = ({ color, name, value }: { color: string; name: string; value?: string }) => (
  <div className="flex flex-col items-center">
    <div className={`w-20 h-20 rounded-md mb-2`} style={{ backgroundColor: color }}></div>
    <div className="text-sm font-medium">{name}</div>
    {value && <div className="text-xs text-muted-foreground">{value}</div>}
  </div>
);

/**
 * ColorPalette komponens - A design rendszer színpalettáját megjelenítő komponens
 */
export const ColorPalette = () => {
  const theme = useTheme();
  const colors = theme.colors;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Color Palette</CardTitle>
        <CardDescription>Primary brand colors and supporting palette</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-3">Brand Colors</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <ColorBox color={colors.primary[500]} name="Primary" value={colors.primary[500]} />
              <ColorBox color={colors.secondary[500]} name="Secondary" value={colors.secondary[500]} />
              <ColorBox color={colors.accent[500]} name="Accent" value={colors.accent[500]} />
              <ColorBox color={colors.success} name="Success" value={colors.success} />
              <ColorBox color={colors.danger} name="Danger" value={colors.danger} />
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-semibold mb-3">Primary Shades</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <ColorBox color={colors.primary[100]} name="Primary 100" value={colors.primary[100]} />
              <ColorBox color={colors.primary[300]} name="Primary 300" value={colors.primary[300]} />
              <ColorBox color={colors.primary[500]} name="Primary 500" value={colors.primary[500]} />
              <ColorBox color={colors.primary[700]} name="Primary 700" value={colors.primary[700]} />
              <ColorBox color={colors.primary[900]} name="Primary 900" value={colors.primary[900]} />
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-semibold mb-3">Roadmap Phase Colors</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <ColorBox color={colors.phase[1]} name="Phase 1" value={colors.phase[1]} />
              <ColorBox color={colors.phase[2]} name="Phase 2" value={colors.phase[2]} />
              <ColorBox color={colors.phase[3]} name="Phase 3" value={colors.phase[3]} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
