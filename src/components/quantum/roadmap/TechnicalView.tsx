
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rocket, Database, Code as CodeIcon } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

export function TechnicalView() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Rocket className="h-5 w-5 mr-2 text-blue-600" />
            Quantum2025Mind AI MVP Development - 20 Steps
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <h3 className="font-medium text-lg mb-3 text-blue-800">1. Product Strategy and MVP Goals</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h4 className="font-medium mb-2 text-blue-700 flex items-center">
                  <span className="bg-blue-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">1</span>
                  Feature Prioritization
                </h4>
                <p className="text-sm">
                  Select primary modules for MVP development: QBankShield, tokenized transactions, subscription system.
                </p>
                <Badge className="mt-2 bg-blue-200 text-blue-800">Q2 2024</Badge>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h4 className="font-medium mb-2 text-blue-700 flex items-center">
                  <span className="bg-blue-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">2</span>
                  Target Audience Definition
                </h4>
                <p className="text-sm">
                  Define who the MVP is for: investor demos, pilot customers, or sandbox demonstrations.
                </p>
                <Badge className="mt-2 bg-blue-200 text-blue-800">Q2 2024</Badge>
              </div>
            </div>
          </div>
          
          {/* Continue with the other sections */}
          <div className="mb-6">
            <h3 className="font-medium text-lg mb-3 text-purple-800">2. Core Technology Selection</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                <h4 className="font-medium mb-2 text-purple-700 flex items-center">
                  <span className="bg-purple-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">3</span>
                  Backend Tech Stack
                </h4>
                <p className="text-sm">
                  Node.js, Python, or Go for smart contract API integration and backend services.
                </p>
                <Badge className="mt-2 bg-purple-200 text-purple-800">Q2 2024</Badge>
              </div>
              
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                <h4 className="font-medium mb-2 text-purple-700 flex items-center">
                  <span className="bg-purple-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">4</span>
                  Frontend Framework
                </h4>
                <p className="text-sm">
                  React, Next.js, or Vue.js for the user interface and dashboard development.
                </p>
                <Badge className="mt-2 bg-purple-200 text-purple-800">Q2 2024</Badge>
              </div>
              
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                <h4 className="font-medium mb-2 text-purple-700 flex items-center">
                  <span className="bg-purple-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">5</span>
                  Blockchain Selection
                </h4>
                <p className="text-sm">
                  Ethereum testnet (Sepolia/Goerli), Polygon, or BNB Chain for smart contracts.
                </p>
                <Badge className="mt-2 bg-purple-200 text-purple-800">Q2 2024</Badge>
              </div>
            </div>
          </div>
          
          {/* Continue with remaining sections */}
          <div className="mb-6">
            <h3 className="font-medium text-lg mb-3 text-green-800">3. Architecture and Data Model</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                <h4 className="font-medium mb-2 text-green-700 flex items-center">
                  <span className="bg-green-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">6</span>
                  Database Structure
                </h4>
                <p className="text-sm">
                  Schema design for users, subscriptions, transactions, tokens, and legal modules.
                </p>
                <Badge className="mt-2 bg-green-200 text-green-800">Q2-Q3 2024</Badge>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                <h4 className="font-medium mb-2 text-green-700 flex items-center">
                  <span className="bg-green-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">7</span>
                  API Specification
                </h4>
                <p className="text-sm">
                  REST or GraphQL interfaces for each service component and data access layer.
                </p>
                <Badge className="mt-2 bg-green-200 text-green-800">Q2-Q3 2024</Badge>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                <h4 className="font-medium mb-2 text-green-700 flex items-center">
                  <span className="bg-green-700 text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs">8</span>
                  Smart Contract Designs
                </h4>
                <p className="text-sm">
                  Solidity contracts for tokens, audit logs, and subscription management.
                </p>
                <Badge className="mt-2 bg-green-200 text-green-800">Q3 2024</Badge>
              </div>
            </div>
          </div>
          
          {/* And the rest of the sections following the same pattern */}
          {/* ... sections 4-7 with their respective cards */}
        </CardContent>
      </Card>
      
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
    </div>
  );
}
