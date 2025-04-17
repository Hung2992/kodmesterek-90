
import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { QuantumRoadmap } from '@/components/quantum/QuantumRoadmap';
import { QuantumPitchDeck } from '@/components/quantum/QuantumPitchDeck';
import { QBankShield } from '@/components/quantum/QBankShield';

const QuantumHustle = () => {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50">
          <div className="container mx-auto py-6 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold">Quantum2025Mind AI</h1>
                <p className="text-muted-foreground">The Future of Cybersecurity & Privacy</p>
              </div>
              <Badge className="bg-purple-700 text-white">Quantum Hustle Project</Badge>
            </div>
            
            <Tabs defaultValue="pitch">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pitch">Pitch Deck</TabsTrigger>
                <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
                <TabsTrigger value="qbankshield">QBankShield MVP</TabsTrigger>
              </TabsList>
              <TabsContent value="pitch" className="p-4 bg-white rounded-md shadow-sm mt-4">
                <QuantumPitchDeck />
              </TabsContent>
              <TabsContent value="roadmap" className="p-4 bg-white rounded-md shadow-sm mt-4">
                <QuantumRoadmap />
              </TabsContent>
              <TabsContent value="qbankshield" className="p-4 bg-white rounded-md shadow-sm mt-4">
                <QBankShield />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default QuantumHustle;
