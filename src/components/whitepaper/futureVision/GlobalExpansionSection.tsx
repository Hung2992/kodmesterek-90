
import React from 'react';
import { Globe, LightbulbIcon } from "lucide-react";

export function GlobalExpansionSection() {
  return (
    <>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg">6.6 Global Expansion & Research</h3>
      
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-6 mb-8 print:bg-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:gap-4">
          <div>
            <div className="flex items-center mb-3">
              <Globe className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
              <h4 className="font-medium text-gray-900">International Market Growth</h4>
            </div>
            <p className="text-sm text-gray-700 mb-3">
              Strategic expansion into key global markets with focus on:
            </p>
            <ul className="list-disc pl-5 text-xs text-gray-600">
              <li>European Union enterprise security sector</li>
              <li>Asian financial technology market</li>
              <li>North American corporate infrastructure</li>
              <li>Regulatory technology solutions for multinational entities</li>
            </ul>
          </div>
          
          <div>
            <div className="flex items-center mb-3">
              <LightbulbIcon className="h-5 w-5 text-blue-600 mr-2 print:text-gray-700" />
              <h4 className="font-medium text-gray-900">Continuous R&D Investment</h4>
            </div>
            <p className="text-sm text-gray-700 mb-3">
              Advancement of core technologies through:
            </p>
            <ul className="list-disc pl-5 text-xs text-gray-600">
              <li>AI-quantum algorithm research initiatives</li>
              <li>Hackathons and technology competitions</li>
              <li>Academic partnerships with leading institutions</li>
              <li>Edge computing integration with quantum systems</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
