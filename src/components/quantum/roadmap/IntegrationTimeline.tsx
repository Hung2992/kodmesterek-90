
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database } from 'lucide-react';

export function IntegrationTimeline() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <Database className="h-5 w-5 mr-2 text-blue-600" />
          Integration Timeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <div className="absolute left-4 top-0 h-full w-0.5 bg-blue-200"></div>
          <div className="space-y-8 relative">
            <div className="relative pl-10">
              <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white">Q2</div>
              <div>
                <h3 className="font-medium text-blue-800">Q2 2024 - Foundation Phase</h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                    MVP planning and requirements definition
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                    Technology stack selection and architecture design
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                    Initial database schema design
                  </li>
                </ul>
              </div>
            </div>
            
            <div className="relative pl-10">
              <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white">Q3</div>
              <div>
                <h3 className="font-medium text-purple-800">Q3 2024 - Core Development</h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                    Smart contract development and testing
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                    Frontend dashboard implementation
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                    Authentication and subscription modules
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                    Token management system
                  </li>
                </ul>
              </div>
            </div>
            
            <div className="relative pl-10">
              <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white">Q4</div>
              <div>
                <h3 className="font-medium text-green-800">Q4 2024 - MVP Launch</h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                    Security and compliance features
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                    Data visualization and charts
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                    Alpha testing and feedback collection
                  </li>
                </ul>
              </div>
            </div>
            
            <div className="relative pl-10">
              <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white">Q1</div>
              <div>
                <h3 className="font-medium text-amber-800">Q1 2025 - Market Introduction</h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-amber-500 mr-2"></div>
                    Demo presentations for investors
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-amber-500 mr-2"></div>
                    First pilot with selected financial institutions
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-amber-500 mr-2"></div>
                    Token pre-sale preparations
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
