
import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Import refactored components
import { DevelopmentManifesto as ManifestoComponent } from '@/components/docs/DevelopmentManifesto';
import { CodingStandards } from '@/components/docs/CodingStandards';
import { DesignPatternGuide } from '@/components/docs/DesignPatternGuide';
import { TestingStrategy } from '@/components/docs/TestingStrategy';
import { GitWorkflow } from '@/components/docs/GitWorkflow';
import { DocumentationStandards } from '@/components/docs/DocumentationStandards';

/**
 * DevelopmentManifesto - Fejlesztői elveket és kódolási szabványokat bemutató oldal
 */
const DevelopmentManifesto = () => {  
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50">
          <div className="container mx-auto py-6 space-y-8">
            <div>
              <h1 className="text-3xl font-bold mb-1">Development Manifesto & Coding Standards</h1>
              <p className="text-muted-foreground">Our development philosophy, principles and coding guidelines</p>
            </div>
            
            <Tabs defaultValue="manifesto">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="manifesto">Manifesto</TabsTrigger>
                <TabsTrigger value="coding">Coding</TabsTrigger>
                <TabsTrigger value="patterns">Design Patterns</TabsTrigger>
                <TabsTrigger value="testing">Testing</TabsTrigger>
                <TabsTrigger value="git">Git Workflow</TabsTrigger>
                <TabsTrigger value="documentation">Documentation</TabsTrigger>
              </TabsList>
              
              <TabsContent value="manifesto" className="mt-6 space-y-6">
                <ManifestoComponent />
              </TabsContent>
              
              <TabsContent value="coding" className="mt-6 space-y-6">
                <CodingStandards />
              </TabsContent>
              
              <TabsContent value="patterns" className="mt-6 space-y-6">
                <DesignPatternGuide />
              </TabsContent>
              
              <TabsContent value="testing" className="mt-6 space-y-6">
                <TestingStrategy />
              </TabsContent>
              
              <TabsContent value="git" className="mt-6 space-y-6">
                <GitWorkflow />
              </TabsContent>
              
              <TabsContent value="documentation" className="mt-6 space-y-6">
                <DocumentationStandards />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DevelopmentManifesto;
