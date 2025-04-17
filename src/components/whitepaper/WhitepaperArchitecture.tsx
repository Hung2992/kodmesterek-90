
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Shield, Eye, FileCode, Lock, Database, Network } from "lucide-react";

export function WhitepaperArchitecture() {
  return (
    <section className="mb-12 print:mb-8">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 print:text-xl">2. Architecture</h2>
      
      <p className="text-gray-700 mb-6">
        The ShadowLayer Protocol implements a layered security architecture, where each layer provides specific protection functionality while working in concert with other layers to create a comprehensive defense system.
      </p>
      
      <h3 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg">2.1 Security Layer Structure</h3>
      
      <div className="relative overflow-hidden mb-10 print:mb-6">
        {/* Architecture Diagram */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-100 print:border-gray-300 print:bg-white">
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-center bg-blue-600 text-white p-3 rounded-t-lg print:bg-gray-800">
              <Shield className="h-5 w-5 mr-2" />
              <span className="font-medium">ShadowLayer Protocol</span>
            </div>
            
            {/* Layer 1 */}
            <Card className="border-blue-200 print:border-gray-300">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <Lock className="h-5 w-5 mr-2 text-blue-600 print:text-gray-600" />
                  <h4 className="font-semibold text-gray-900">MetaWatermark Layer</h4>
                </div>
                <p className="text-sm text-gray-600">
                  Embeds invisible ownership identifiers throughout the codebase and data structures, making unauthorized use traceable.
                </p>
              </CardContent>
            </Card>
            
            <div className="flex justify-center">
              <div className="h-8 w-0.5 bg-blue-200 print:bg-gray-300"></div>
            </div>
            
            {/* Layer 2 */}
            <Card className="border-blue-200 print:border-gray-300">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <Eye className="h-5 w-5 mr-2 text-blue-600 print:text-gray-600" />
                  <h4 className="font-semibold text-gray-900">HoneyTrap Logic Layer</h4>
                </div>
                <p className="text-sm text-gray-600">
                  Implements deceptive code paths that activate when unauthorized copying or reverse engineering is detected.
                </p>
              </CardContent>
            </Card>
            
            <div className="flex justify-center">
              <div className="h-8 w-0.5 bg-blue-200 print:bg-gray-300"></div>
            </div>
            
            {/* Layer 3 */}
            <Card className="border-blue-200 print:border-gray-300">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <Database className="h-5 w-5 mr-2 text-blue-600 print:text-gray-600" />
                  <h4 className="font-semibold text-gray-900">QuantumFingerprint Layer</h4>
                </div>
                <p className="text-sm text-gray-600">
                  Generates environment-specific execution keys that validate the system is running in an authorized context.
                </p>
              </CardContent>
            </Card>
            
            <div className="flex justify-center">
              <div className="h-8 w-0.5 bg-blue-200 print:bg-gray-300"></div>
            </div>
            
            {/* Layer 4 */}
            <Card className="border-blue-200 print:border-gray-300">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <Network className="h-5 w-5 mr-2 text-blue-600 print:text-gray-600" />
                  <h4 className="font-semibold text-gray-900">Verification Network Layer</h4>
                </div>
                <p className="text-sm text-gray-600">
                  Maintains distributed integrity verification through secure validator nodes that monitor for anomalous behavior.
                </p>
              </CardContent>
            </Card>
            
            <div className="flex justify-center">
              <div className="h-8 w-0.5 bg-blue-200 print:bg-gray-300"></div>
            </div>
            
            {/* Layer 5 */}
            <Card className="border-blue-200 print:border-gray-300">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <FileCode className="h-5 w-5 mr-2 text-blue-600 print:text-gray-600" />
                  <h4 className="font-semibold text-gray-900">Ethical Governance Layer</h4>
                </div>
                <p className="text-sm text-gray-600">
                  Enforces usage policies and ethical boundaries, preventing deployment in unauthorized or harmful contexts.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <h3 className="text-xl font-semibold text-gray-800 mt-8 mb-4 print:text-lg">2.2 Defense Strategies</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print:gap-4">
        <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <h4 className="font-medium text-gray-900 mb-3">DNS Protection</h4>
          <p className="text-sm text-gray-600 mb-3">
            Each module contains a hidden DNS verification system that validates whether the execution environment is authorized. 
            This creates a secure chain of trust from the user to the system.
          </p>
          <p className="text-xs text-gray-500">
            Implementation: DNS-over-HTTPS with secure token exchange
          </p>
        </div>
        
        <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <h4 className="font-medium text-gray-900 mb-3">Loop Logic</h4>
          <p className="text-sm text-gray-600 mb-3">
            When unauthorized access is detected, the system can implement resource-intensive loops or 
            degraded functionality that makes unauthorized usage impractical without triggering obvious errors.
          </p>
          <p className="text-xs text-gray-500">
            Implementation: Adaptive computational complexity scaling
          </p>
        </div>
        
        <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <h4 className="font-medium text-gray-900 mb-3">Hidden Code Blocks</h4>
          <p className="text-sm text-gray-600 mb-3">
            Critical functionality is obscured through advanced code obfuscation techniques that maintain 
            performance while making reverse engineering exponentially more difficult.
          </p>
          <p className="text-xs text-gray-500">
            Implementation: Polymorphic code with quantum-inspired encryption
          </p>
        </div>
        
        <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <h4 className="font-medium text-gray-900 mb-3">Distributed Verification</h4>
          <p className="text-sm text-gray-600 mb-3">
            Multiple validator nodes communicate to verify system integrity, creating a consensus-based approach 
            to detecting and responding to security threats.
          </p>
          <p className="text-xs text-gray-500">
            Implementation: Secure multi-party computation protocol
          </p>
        </div>
      </div>
    </section>
  );
}
