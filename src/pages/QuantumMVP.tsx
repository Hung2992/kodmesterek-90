
import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { MVPArchitecture } from '@/components/quantum/MVPArchitecture';
import { MVPSmartContracts } from '@/components/quantum/MVPSmartContracts';
import { MVPTokenIntegration } from '@/components/quantum/MVPTokenIntegration';
import { CodeBracket, FileCode, Database, Blocks } from 'lucide-react';

const QuantumMVP = () => {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50">
          <div className="container mx-auto py-6 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold">Quantum2025Mind AI - MVP Development</h1>
                <p className="text-muted-foreground">Technical specification and development roadmap</p>
              </div>
              <div className="flex items-center gap-2">
                <Link to="/quantum-hustle">
                  <Button variant="outline" size="sm">Back to Quantum Hustle</Button>
                </Link>
              </div>
            </div>
            
            <Tabs defaultValue="architecture">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="architecture" className="flex items-center gap-1">
                  <Database className="h-4 w-4" />
                  Technical Architecture
                </TabsTrigger>
                <TabsTrigger value="smart-contracts" className="flex items-center gap-1">
                  <CodeBracket className="h-4 w-4" />
                  Smart Contracts
                </TabsTrigger>
                <TabsTrigger value="token-integration" className="flex items-center gap-1">
                  <Blocks className="h-4 w-4" />
                  Token Integration
                </TabsTrigger>
                <TabsTrigger value="code-examples" className="flex items-center gap-1">
                  <FileCode className="h-4 w-4" />
                  Code Examples
                </TabsTrigger>
              </TabsList>
              <TabsContent value="architecture" className="p-4 bg-white rounded-md shadow-sm mt-4">
                <MVPArchitecture />
              </TabsContent>
              <TabsContent value="smart-contracts" className="p-4 bg-white rounded-md shadow-sm mt-4">
                <MVPSmartContracts />
              </TabsContent>
              <TabsContent value="token-integration" className="p-4 bg-white rounded-md shadow-sm mt-4">
                <MVPTokenIntegration />
              </TabsContent>
              <TabsContent value="code-examples" className="p-4 bg-white rounded-md shadow-sm mt-4">
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold">Implementation Examples</h2>
                  <p className="text-gray-500">Example code snippets and implementation details will be added here as the project progresses.</p>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default QuantumMVP;
