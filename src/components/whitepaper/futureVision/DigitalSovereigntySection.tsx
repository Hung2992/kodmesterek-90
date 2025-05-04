
import React from 'react';
import { Rocket } from "lucide-react";

export function DigitalSovereigntySection() {
  return (
    <>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg">6.7 Digital Sovereignty Framework</h3>
      
      <p className="text-gray-700 mb-4">
        The ultimate vision for ShadowLayer extends beyond technical protection to establish a comprehensive 
        framework for digital sovereignty:
      </p>
      
      <div className="bg-white p-6 rounded-lg border border-gray-200 print:border-gray-300">
        <div className="flex items-start mb-6">
          <Rocket className="h-6 w-6 text-blue-600 mr-3 flex-shrink-0 print:text-gray-700" />
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">The Lovable Digital Sovereignty Initiative</h4>
            <p className="text-gray-700">
              A comprehensive approach to digital independence and ethical technology deployment that combines:
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:gap-4">
          <div>
            <h5 className="font-medium text-gray-900 mb-2">Technology Foundations</h5>
            <ul className="list-disc pl-6 space-y-1 text-gray-700 text-sm">
              <li>Independently verifiable software supply chains</li>
              <li>Self-sustaining digital infrastructure</li>
              <li>Quantum-secured communications networks</li>
              <li>AI systems with inherent ethical boundaries</li>
              <li>Decentralized validation and certification</li>
            </ul>
          </div>
          
          <div>
            <h5 className="font-medium text-gray-900 mb-2">Governance Model</h5>
            <ul className="list-disc pl-6 space-y-1 text-gray-700 text-sm">
              <li>Multi-stakeholder oversight structures</li>
              <li>Transparent accountability mechanisms</li>
              <li>Clearly defined ethical boundaries</li>
              <li>Cross-border collaboration frameworks</li>
              <li>Democratic technology stewardship</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-6 text-center italic text-gray-600 border-t border-gray-100 pt-4 print:border-gray-300">
          "The aim is not isolation, but rather principled interconnection - technology that cooperates globally 
          while maintaining independence and ethical integrity."
        </div>
      </div>
    </>
  );
}
