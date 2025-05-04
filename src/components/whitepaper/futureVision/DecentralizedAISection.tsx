
import React from 'react';
import { Database, Shield, Network } from "lucide-react";

export function DecentralizedAISection() {
  return (
    <>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg">6.5 Decentralized AI Protection</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 print:gap-4">
        <div className="bg-white p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <div className="flex items-center mb-3">
            <Database className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
            <h4 className="font-medium text-gray-900">Distributed Validation Network</h4>
          </div>
          <p className="text-sm text-gray-700">
            A global network of trusted validator nodes that work together to validate software 
            integrity and license compliance without central authority.
          </p>
        </div>
        
        <div className="bg-white p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <div className="flex items-center mb-3">
            <Shield className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
            <h4 className="font-medium text-gray-900">Self-Sovereign Identity</h4>
          </div>
          <p className="text-sm text-gray-700">
            AI systems with embedded identity and integrity verification that doesn't rely on 
            central authentication servers or constant online connectivity.
          </p>
        </div>
        
        <div className="bg-white p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <div className="flex items-center mb-3">
            <Network className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
            <h4 className="font-medium text-gray-900">Consensus-Based Defense</h4>
          </div>
          <p className="text-sm text-gray-700">
            Security measures that activate based on consensus from multiple independent verification 
            sources, increasing resilience against sophisticated attacks.
          </p>
        </div>
      </div>
    </>
  );
}
