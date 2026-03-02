import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { PersonalFinanceDashboard } from '@/components/finance/PersonalFinanceDashboard';

const MyFinancePage = () => {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto py-6">
            <h1 className="text-2xl font-bold mb-6">Pénzügyeim</h1>
            <PersonalFinanceDashboard />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MyFinancePage;
