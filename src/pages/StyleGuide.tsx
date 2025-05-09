
import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RoadmapProvider } from '@/components/quantum/roadmap/RoadmapContext';

// Import refactored components
import { ColorPalette } from '@/components/styleguide/ColorPalette';
import { TypographyGuide } from '@/components/styleguide/TypographyGuide';
import { ComponentShowcase } from '@/components/styleguide/ComponentShowcase';
import { RoadmapPhaseGuide } from '@/components/styleguide/RoadmapPhaseGuide';
import { SpacingGuide } from '@/components/styleguide/SpacingGuide';

/**
 * StyleGuide - A design rendszer dokumentációját és vizuális példáit bemutató oldal
 */
const StyleGuide = () => {  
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

export default StyleGuide;
