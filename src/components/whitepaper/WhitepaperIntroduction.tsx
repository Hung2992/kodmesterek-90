
import React from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

export function WhitepaperIntroduction() {
  return (
    <section className="mb-12 print:mb-8">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 print:text-xl">1. Introduction</h2>
      
      <Alert className="bg-blue-50 border-blue-200 mb-6 print:bg-gray-100 print:border-gray-200">
        <AlertTriangle className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800 print:text-gray-800">
          This document contains proprietary technology information. Distribution is restricted to authorized partners and investors under NDA.
        </AlertDescription>
      </Alert>
      
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800 print:text-lg">1.1 What is the ShadowLayer Protocol?</h3>
        <p className="text-gray-700">
          The ShadowLayer Protocol is an advanced multi-layered security framework designed to protect high-value AI systems, intellectual property, and quantum-based applications. Unlike traditional security measures that focus solely on external threats, ShadowLayer embeds protection directly into the system's core architecture, creating a self-aware, self-defending ecosystem.
        </p>
        
        <h3 className="text-xl font-semibold text-gray-800 mt-6 print:text-lg">1.2 Why is it Essential for Future AI Systems?</h3>
        <p className="text-gray-700">
          As AI systems become more sophisticated and valuable, they face unprecedented security challenges:
        </p>
        <ul className="list-disc pl-6 mt-2 space-y-2 text-gray-700">
          <li>Unauthorized replication and model theft</li>
          <li>Adversarial attacks targeting core functionality</li>
          <li>IP infringement through reverse engineering</li>
          <li>Data exfiltration via sophisticated methods</li>
          <li>Quantum-level security threats emerging with quantum computing</li>
        </ul>
        
        <p className="text-gray-700 mt-4">
          ShadowLayer addresses these challenges through a revolutionary approach that combines traditional security with AI-native protection mechanisms, quantum-resistant encryption, and ethical governance frameworks.
        </p>
        
        <h3 className="text-xl font-semibold text-gray-800 mt-6 print:text-lg">1.3 Core Security Philosophy</h3>
        <p className="text-gray-700">
          The ShadowLayer Protocol operates on three fundamental principles:
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 print:border-gray-300">
            <h4 className="font-medium text-gray-900 mb-2">Self-Awareness</h4>
            <p className="text-sm text-gray-600">
              Systems protected by ShadowLayer maintain constant awareness of their execution environment, integrity status, and usage patterns.
            </p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 print:border-gray-300">
            <h4 className="font-medium text-gray-900 mb-2">Proactive Defense</h4>
            <p className="text-sm text-gray-600">
              Rather than waiting for attacks, ShadowLayer continuously monitors for anomalies and implements counter-measures before breaches occur.
            </p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 print:border-gray-300">
            <h4 className="font-medium text-gray-900 mb-2">Ethical Boundaries</h4>
            <p className="text-sm text-gray-600">
              All defense mechanisms operate within strict ethical guidelines, avoiding harmful countermeasures while effectively protecting assets.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
