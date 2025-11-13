import React from 'react';
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import { HierarchyVisualizer } from "@/components/quantum-financial/HierarchyVisualizer";

export default function QuantumFinancialHierarchy() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 md:ml-64">
          <div className="max-w-7xl mx-auto">
            <HierarchyVisualizer />
          </div>
        </main>
      </div>
    </div>
  );
}
