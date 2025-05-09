
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTheme } from '@/styles/theme/ThemeProvider';

/**
 * TypographyGuide komponens - A design rendszer tipográfiai stílusait megjelenítő komponens
 */
export const TypographyGuide = () => {
  const theme = useTheme();
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Typography</CardTitle>
        <CardDescription>Text styles and font settings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <h1 className="text-4xl font-bold">Heading 1 (4xl)</h1>
          <h2 className="text-3xl font-bold">Heading 2 (3xl)</h2>
          <h3 className="text-2xl font-bold">Heading 3 (2xl)</h3>
          <h4 className="text-xl font-bold">Heading 4 (xl)</h4>
          <h5 className="text-lg font-bold">Heading 5 (lg)</h5>
          <h6 className="text-base font-bold">Heading 6 (base)</h6>
        </div>
        
        <Separator />
        
        <div className="space-y-3">
          <p className="text-base">Base paragraph text. This is the standard text size used throughout the application.</p>
          <p className="text-sm">Small text, used for secondary information and labels.</p>
          <p className="text-xs">Extra small text, used for captions and footnotes.</p>
        </div>
        
        <Separator />
        
        <div className="space-y-3">
          <p className="font-light">Font Weight: Light (300)</p>
          <p className="font-normal">Font Weight: Regular (400)</p>
          <p className="font-medium">Font Weight: Medium (500)</p>
          <p className="font-semibold">Font Weight: Semi-Bold (600)</p>
          <p className="font-bold">Font Weight: Bold (700)</p>
        </div>
      </CardContent>
    </Card>
  );
};
