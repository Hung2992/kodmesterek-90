
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Shield, AlertTriangle, CheckCircle, XCircle } from "lucide-react";

export function WhitepaperScenarios() {
  return (
    <section className="mb-12 print:mb-8">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 print:text-xl">4. Real-World Scenarios</h2>
      
      <p className="text-gray-700 mb-6">
        The following scenarios illustrate how the ShadowLayer Protocol functions in practical situations, 
        demonstrating its effectiveness against common security threats and challenges.
      </p>
      
      <div className="space-y-8 print:space-y-6">
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden print:border-gray-300">
          <div className="bg-red-50 p-4 border-b border-red-100 print:bg-gray-100 print:border-gray-300">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-2 print:text-gray-700" />
              <h3 className="text-lg font-semibold text-red-900 print:text-gray-900">Scenario 1: System Copying Attempt</h3>
            </div>
          </div>
          
          <div className="p-5">
            <h4 className="font-medium text-gray-900 mb-3">Situation:</h4>
            <p className="text-gray-700 mb-4">
              An unauthorized actor attempts to clone the entire system by copying files and deploying 
              them in an unauthorized environment without a valid license.
            </p>
            
            <h4 className="font-medium text-gray-900 mb-3">ShadowLayer Response:</h4>
            <ol className="list-decimal pl-6 space-y-3 text-gray-700">
              <li>
                <strong>Detection Phase:</strong> Upon initialization in the new environment, the MetaWatermark 
                layer identifies that the hardware fingerprint does not match any authorized systems.
              </li>
              <li>
                <strong>Verification Attempt:</strong> The system attempts to validate with the licensing 
                authority but receives no valid response, triggering the HoneyTrap Logic layer.
              </li>
              <li>
                <strong>Defense Activation:</strong> Instead of displaying an obvious error, the system 
                activates "graceful degradation mode":
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Core functions appear to work but produce subtle inaccuracies</li>
                  <li>Performance gradually degrades over time</li>
                  <li>Automated bug-like behaviors are introduced randomly</li>
                  <li>Memory usage increases exponentially</li>
                </ul>
              </li>
              <li>
                <strong>Reporting:</strong> If the system can establish outbound communication, it sends 
                anonymized telemetry about the unauthorized deployment to the security monitoring network.
              </li>
            </ol>
            
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100 print:border-gray-300">
              <Badge className="bg-red-100 text-red-800 print:bg-gray-100 print:text-gray-800">Threat: High</Badge>
              <span className="flex items-center text-green-600 print:text-gray-700">
                <CheckCircle className="h-4 w-4 mr-1" />
                Protected by ShadowLayer
              </span>
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden print:border-gray-300">
          <div className="bg-amber-50 p-4 border-b border-amber-100 print:bg-gray-100 print:border-gray-300">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-amber-600 mr-2 print:text-gray-700" />
              <h3 className="text-lg font-semibold text-amber-900 print:text-gray-900">Scenario 2: Environment Validation</h3>
            </div>
          </div>
          
          <div className="p-5">
            <h4 className="font-medium text-gray-900 mb-3">Situation:</h4>
            <p className="text-gray-700 mb-4">
              A legitimate user with a valid license attempts to run the system in an approved environment, 
              but in an offline setting without internet connectivity.
            </p>
            
            <h4 className="font-medium text-gray-900 mb-3">ShadowLayer Response:</h4>
            <ol className="list-decimal pl-6 space-y-3 text-gray-700">
              <li>
                <strong>Initial Check:</strong> The system detects that it cannot connect to the validation 
                servers for online verification.
              </li>
              <li>
                <strong>Local Validation:</strong> The QuantumFingerprint layer activates, performing local 
                validation using:
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Cryptographic verification of the license file</li>
                  <li>Hardware fingerprint comparison with embedded authorized profile</li>
                  <li>Time-based token validation with grace period calculation</li>
                </ul>
              </li>
              <li>
                <strong>Grace Period Activation:</strong> The system confirms that:
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>The license is valid and not expired</li>
                  <li>The hardware profile matches authorized configuration</li>
                  <li>The system clock has not been tampered with</li>
                </ul>
              </li>
              <li>
                <strong>Operation:</strong> Full functionality is granted for the offline grace period 
                (typically 30-90 days depending on license type). The system will request online validation 
                when connectivity is restored.
              </li>
            </ol>
            
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100 print:border-gray-300">
              <Badge className="bg-amber-100 text-amber-800 print:bg-gray-100 print:text-gray-800">Challenge: Medium</Badge>
              <span className="flex items-center text-green-600 print:text-gray-700">
                <CheckCircle className="h-4 w-4 mr-1" />
                Supported by ShadowLayer
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
