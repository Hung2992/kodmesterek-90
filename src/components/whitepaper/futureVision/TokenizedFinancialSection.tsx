
import React from 'react';
import { Badge } from "@/components/ui/badge";

export function TokenizedFinancialSection() {
  return (
    <>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg">6.2 Tokenized Financial Ecosystem</h3>
      
      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg p-6 mb-8 print:bg-gray-100">
        <div className="flex items-start">
          <div className="mr-4 mt-1">
            <Badge className="bg-amber-600">2024-2026</Badge>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Advanced DeFi Integration & Market Expansion</h4>
            <p className="text-gray-700 mb-4">
              As tokenized assets and DeFi sectors gain increasing attention, ShadowLayer is strategically 
              positioned to secure and enhance these emerging markets:
            </p>
            
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>
                <strong>Cross-Sector Expansion:</strong> Extending ShadowLayer services to new industries 
                including healthcare, supply chain, and government infrastructure.
              </li>
              <li>
                <strong>Tokenized Asset Protection:</strong> Specialized security protocols for NFTs, 
                digital securities, and other tokenized assets with quantum-resistant verification.
              </li>
              <li>
                <strong>Smart Contract Optimization:</strong> Enhanced transaction speeds and security 
                through next-generation smart contract protocols with built-in audit capabilities.
              </li>
              <li>
                <strong>DeFi Security Layer:</strong> Dedicated protection mechanisms for decentralized 
                exchanges, lending platforms, and yield aggregators.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
