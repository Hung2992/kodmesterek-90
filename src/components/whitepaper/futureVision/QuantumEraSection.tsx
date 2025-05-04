
import React from 'react';
import { Badge } from "@/components/ui/badge";

export function QuantumEraSection() {
  return (
    <>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg">6.1 Quantum Era Preparedness</h3>
      
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6 mb-8 print:bg-gray-100">
        <div className="flex items-start">
          <div className="mr-4 mt-1">
            <Badge className="bg-purple-600">2025-2030</Badge>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Quantum-Resistant Security Infrastructure</h4>
            <p className="text-gray-700 mb-4">
              As quantum computing advances, traditional encryption methods will become vulnerable. 
              ShadowLayer is preparing for this transition through:
            </p>
            
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>
                <strong>Post-Quantum Cryptography:</strong> Implementing lattice-based and hash-based 
                cryptographic algorithms that resist quantum attacks.
              </li>
              <li>
                <strong>Quantum Key Distribution (QKD):</strong> Research partnerships to develop 
                practical quantum key distribution for ultra-secure communication channels.
              </li>
              <li>
                <strong>Homomorphic Encryption:</strong> Enabling computation on encrypted data without 
                exposing the underlying information.
              </li>
              <li>
                <strong>Quantum Secure Authentication:</strong> Developing authentication methods that 
                leverage quantum properties for unforgeable identity verification.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
