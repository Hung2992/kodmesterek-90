
import React from 'react';
import { Layers, Zap, Building } from "lucide-react";

export function GrowthSection() {
  return (
    <>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg">6.4 Growth & Innovation Strategy</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 print:gap-4">
        <div className="bg-white p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <div className="flex items-center mb-3">
            <Layers className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
            <h4 className="font-medium text-gray-900">Service Portfolio Expansion</h4>
          </div>
          <p className="text-sm text-gray-700">
            Expanding our offerings beyond security into integrated platforms that combine AI-based risk analysis, 
            predictive analytics, and automated processes for multiple sectors.
          </p>
        </div>
        
        <div className="bg-white p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <div className="flex items-center mb-3">
            <Zap className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
            <h4 className="font-medium text-gray-900">Enhanced User Experience</h4>
          </div>
          <p className="text-sm text-gray-700">
            Development of intuitive interfaces and personalized offerings that make complex quantum and AI 
            security technologies accessible to non-technical users.
          </p>
        </div>
        
        <div className="bg-white p-5 rounded-lg border border-gray-200 print:border-gray-300">
          <div className="flex items-center mb-3">
            <Building className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
            <h4 className="font-medium text-gray-900">Strategic Partnerships</h4>
          </div>
          <p className="text-sm text-gray-700">
            Collaborations with enterprises, research institutions, and blockchain/AI startups to accelerate 
            technological advancement and increase market penetration.
          </p>
        </div>
      </div>
    </>
  );
}
