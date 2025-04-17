
import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { WhitepaperHeader } from '@/components/whitepaper/WhitepaperHeader';
import { WhitepaperIntroduction } from '@/components/whitepaper/WhitepaperIntroduction';
import { WhitepaperArchitecture } from '@/components/whitepaper/WhitepaperArchitecture';
import { WhitepaperCodeExamples } from '@/components/whitepaper/WhitepaperCodeExamples';
import { WhitepaperScenarios } from '@/components/whitepaper/WhitepaperScenarios';
import { WhitepaperEthicalFramework } from '@/components/whitepaper/WhitepaperEthicalFramework';
import { WhitepaperFutureVision } from '@/components/whitepaper/WhitepaperFutureVision';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Printer, Download, Lock } from 'lucide-react';

const ShadowLayerWhitepaper = () => {
  const { toast } = useToast();
  const [accessGranted, setAccessGranted] = useState(true); // Default to true for demo

  const handleExportPDF = () => {
    toast({
      title: "PDF Export",
      description: "Exporting whitepaper to PDF format...",
      duration: 3000,
    });
    // In a real implementation, this would trigger PDF generation
  };

  const handlePrint = () => {
    toast({
      title: "Print Document",
      description: "Preparing document for printing...",
      duration: 3000,
    });
    window.print();
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50 print:bg-white">
          <div className="container mx-auto py-8 space-y-8 print:py-2 print:space-y-4">
            {accessGranted ? (
              <>
                <div className="flex justify-between items-center print:hidden">
                  <h1 className="text-3xl font-bold text-gray-900">ShadowLayer Protocol Whitepaper</h1>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex items-center gap-1"
                      onClick={handlePrint}
                    >
                      <Printer className="h-4 w-4" />
                      Print
                    </Button>
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700"
                      onClick={handleExportPDF}
                    >
                      <Download className="h-4 w-4" />
                      Export PDF
                    </Button>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow-md p-8 print:shadow-none print:p-0">
                  <WhitepaperHeader />
                  <WhitepaperIntroduction />
                  <WhitepaperArchitecture />
                  <WhitepaperCodeExamples />
                  <WhitepaperScenarios />
                  <WhitepaperEthicalFramework />
                  <WhitepaperFutureVision />
                  
                  <div className="mt-16 border-t border-gray-200 pt-6 text-center text-gray-500 text-sm print:mt-8">
                    <p>© {new Date().getFullYear()} Lovable. All rights reserved.</p>
                    <p>CONFIDENTIAL - For authorized recipients only</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-[80vh]">
                <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full">
                  <div className="flex flex-col items-center text-center">
                    <Lock className="h-16 w-16 text-blue-600 mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Restricted Access</h2>
                    <p className="text-gray-600 mb-6">
                      The ShadowLayer Protocol Whitepaper is restricted to authorized partners and investors.
                    </p>
                    <Button 
                      onClick={() => setAccessGranted(true)}
                      className="w-full"
                    >
                      Request Access
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ShadowLayerWhitepaper;
