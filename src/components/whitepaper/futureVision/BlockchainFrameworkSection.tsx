
import React from 'react';
import { Coins, BarChart3 } from "lucide-react";

export function BlockchainFrameworkSection() {
  return (
    <>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg">6.3 Blockchain Transaction Framework</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print:gap-4">
        <div className="bg-white p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <div className="flex items-center mb-3">
            <Coins className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
            <h4 className="font-medium text-gray-900">Advanced Transaction Systems</h4>
          </div>
          <p className="text-sm text-gray-700 mb-3">
            Optimized blockchain protocols that dramatically enhance transaction throughput while maintaining 
            the highest security standards, reducing gas fees and confirmation times.
          </p>
          <ul className="list-disc pl-5 text-xs text-gray-600">
            <li>Layer-2 security validation</li>
            <li>Sharded transaction processing</li>
            <li>Zero-knowledge batch verification</li>
          </ul>
        </div>
        
        <div className="bg-white p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <div className="flex items-center mb-3">
            <BarChart3 className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
            <h4 className="font-medium text-gray-900">Expanding Subscriber Base</h4>
          </div>
          <p className="text-sm text-gray-700 mb-3">
            Strategic initiatives to grow our subscriber ecosystem across various sectors, with specialized 
            security solutions tailored to industry-specific needs.
          </p>
          <ul className="list-disc pl-5 text-xs text-gray-600">
            <li>Enterprise governance protocols</li>
            <li>Industry-specific compliance frameworks</li>
            <li>Tiered subscription models with customization</li>
          </ul>
        </div>
      </div>
    </>
  );
}
