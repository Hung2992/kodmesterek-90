import React from 'react';
import { Navbar } from '@/components/Navbar';
import { WorkspaceSelector } from '@/components/workspace';

/**
 * WorkspacePage - Main entry point for role-based workspaces
 * 
 * Automatically loads the appropriate workspace based on the user's role
 */
const WorkspacePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar />
      <main className="container mx-auto py-6 px-4">
        <WorkspaceSelector />
      </main>
    </div>
  );
};

export default WorkspacePage;
