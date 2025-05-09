
import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Shield, ShieldCheck, ShieldHalf, ShieldAlert } from "lucide-react";
import { useTheme } from '@/styles/theme/ThemeProvider';
import { usePhaseStyles } from '@/styles/theme/ThemeUtils';
import { StepItem } from '@/components/quantum/roadmap/StepItem';
import { RoadmapProvider } from '@/components/quantum/roadmap/RoadmapContext';

const StyleGuide = () => {
  const theme = useTheme();
  
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50">
          <div className="container mx-auto py-6 space-y-8">
            <div>
              <h1 className="text-3xl font-bold mb-1">Design System</h1>
              <p className="text-muted-foreground">Complete visual guidelines and component library</p>
            </div>
            
            <Tabs defaultValue="colors">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="colors">Colors</TabsTrigger>
                <TabsTrigger value="typography">Typography</TabsTrigger>
                <TabsTrigger value="components">Components</TabsTrigger>
                <TabsTrigger value="roadmap-phases">Roadmap Phases</TabsTrigger>
                <TabsTrigger value="spacing">Spacing & Layout</TabsTrigger>
              </TabsList>
              
              <TabsContent value="colors" className="mt-6 space-y-6">
                <ColorPalette />
              </TabsContent>
              
              <TabsContent value="typography" className="mt-6 space-y-6">
                <TypographyGuide />
              </TabsContent>
              
              <TabsContent value="components" className="mt-6 space-y-6">
                <ComponentShowcase />
              </TabsContent>
              
              <TabsContent value="roadmap-phases" className="mt-6 space-y-6">
                <RoadmapProvider>
                  <RoadmapPhaseGuide />
                </RoadmapProvider>
              </TabsContent>
              
              <TabsContent value="spacing" className="mt-6 space-y-6">
                <SpacingGuide />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

// Color Palette showcase
const ColorPalette = () => {
  const theme = useTheme();
  const colors = theme.colors;
  
  const ColorBox = ({ color, name, value }: { color: string; name: string; value?: string }) => (
    <div className="flex flex-col items-center">
      <div className={`w-20 h-20 rounded-md mb-2`} style={{ backgroundColor: color }}></div>
      <div className="text-sm font-medium">{name}</div>
      {value && <div className="text-xs text-muted-foreground">{value}</div>}
    </div>
  );
  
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

// Typography Guide
const TypographyGuide = () => {
  const theme = useTheme();
  const typography = theme.typography;
  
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

// Component Showcase
const ComponentShowcase = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Components</CardTitle>
        <CardDescription>Common UI components used throughout the application</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">Badges</h3>
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge className="bg-blue-500">Custom Blue</Badge>
            <Badge className="bg-purple-500">Custom Purple</Badge>
            <Badge className="bg-amber-500">Custom Amber</Badge>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-semibold mb-3">Cards</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Simple Card</CardTitle>
                <CardDescription>Card description text</CardDescription>
              </CardHeader>
              <CardContent>
                <p>This is a basic card component with header and content.</p>
              </CardContent>
            </Card>
            
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader>
                <CardTitle className="text-blue-700">Custom Styled Card</CardTitle>
                <CardDescription>With custom background and border</CardDescription>
              </CardHeader>
              <CardContent>
                <p>This card uses custom background and border colors.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Roadmap Phase Guide
const RoadmapPhaseGuide = () => {
  const PhaseShowcase = ({ phase }: { phase: 1 | 2 | 3 }) => {
    const styles = usePhaseStyles(phase);
    
    // Fixed the TypeScript error by creating a proper icon mapping
    const iconMapping = {
      'shield': Shield,
      'shield-check': ShieldCheck,
      'shield-half': ShieldHalf, 
      'shield-alert': ShieldAlert
    };
    
    // Type assertion to ensure iconName is a valid key
    const iconKey = styles.iconName as keyof typeof iconMapping;
    const IconComponent = iconMapping[iconKey];
    
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Badge className={styles.badgeClasses}>
            <IconComponent className="h-3 w-3 mr-1" />
            Phase {phase}
          </Badge>
          <span className="text-sm">Badge style for Phase {phase}</span>
        </div>
        
        <div className={`p-4 rounded-lg ${styles.cardClasses} border`}>
          <h3 className="font-medium mb-2">Card style for Phase {phase}</h3>
          <p className="text-sm">This demonstrates the card background and styling for Phase {phase}.</p>
          <div className="mt-2 flex gap-2">
            <div className="p-2 rounded" style={{ backgroundColor: styles.color }}>Base</div>
            <div className="p-2 rounded" style={{ backgroundColor: styles.lightColor }}>Light</div>
            <div className="p-2 rounded text-white" style={{ backgroundColor: styles.darkColor }}>Dark</div>
          </div>
        </div>
        
        <div className="mt-4">
          <StepItem
            number={phase}
            title={`Phase ${phase}: ${styles.phaseName}`}
            description={`This is an example step for ${styles.phaseName}`}
            timing={styles.timePeriod}
            color={phase === 1 ? "blue" : phase === 2 ? "purple" : "amber"}
          />
        </div>
      </div>
    );
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Roadmap Phases</CardTitle>
        <CardDescription>Visual styles for different roadmap phases</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <PhaseShowcase phase={1} />
        <Separator />
        <PhaseShowcase phase={2} />
        <Separator />
        <PhaseShowcase phase={3} />
      </CardContent>
    </Card>
  );
};

// Spacing and Layout Guide
const SpacingGuide = () => {
  const theme = useTheme();
  const spacing = theme.spacing;
  
  const SpacingBox = ({ size, value }: { size: string, value: string }) => (
    <div className="flex flex-col items-center">
      <div className="bg-gray-200 mb-2" style={{ width: value, height: "20px" }}></div>
      <div className="text-sm font-medium">{size}</div>
      <div className="text-xs text-muted-foreground">{value}</div>
    </div>
  );
  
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

export default StyleGuide;
