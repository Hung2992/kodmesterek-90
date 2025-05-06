
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Database, Layout, Blocks, FolderTree, Server, Globe, FileCode, Users } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"; 

export function MVPArchitecture() {
  const [activeSection, setActiveSection] = useState('all');

  return (
    <>
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Quantum2025Mind AI - Technical MVP Architecture</h2>
        <p className="text-gray-600 mb-4">
          The MVP architecture is designed to be modular, scalable, and secure, with a focus on blockchain integration and quantum-resistant security.
        </p>
        
        <div className="flex space-x-2 mb-6">
          <Badge 
            className={`cursor-pointer ${activeSection === 'all' ? 'bg-blue-600' : 'bg-gray-100 text-gray-800'}`}
            onClick={() => setActiveSection('all')}
          >
            All Components
          </Badge>
          <Badge 
            className={`cursor-pointer ${activeSection === 'frontend' ? 'bg-green-600' : 'bg-gray-100 text-gray-800'}`}
            onClick={() => setActiveSection('frontend')}
          >
            Frontend
          </Badge>
          <Badge 
            className={`cursor-pointer ${activeSection === 'backend' ? 'bg-purple-600' : 'bg-gray-100 text-gray-800'}`}
            onClick={() => setActiveSection('backend')}
          >
            Backend
          </Badge>
          <Badge 
            className={`cursor-pointer ${activeSection === 'blockchain' ? 'bg-amber-600' : 'bg-gray-100 text-gray-800'}`}
            onClick={() => setActiveSection('blockchain')}
          >
            Blockchain
          </Badge>
        </div>
      </div>

      <div className="space-y-6">
        <Card className={activeSection !== 'all' && activeSection !== 'overview' ? 'hidden' : ''}>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <FolderTree className="h-5 w-5 mr-2 text-blue-600" />
              Project Structure Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-gray-50 rounded-md font-mono text-sm overflow-x-auto">
              <pre className="whitespace-pre-wrap">
{`/quantum2025mind/
│
├── backend/                  # Backend services
│   ├── api/                  # REST/GraphQL endpoints
│   ├── auth/                 # Authentication & authorization
│   ├── blockchain/           # Smart contract communication
│   ├── db/                   # Database logic (PostgreSQL, MongoDB)
│   └── services/             # Token manager, audit module, etc.
│
├── frontend/                 # User interface (React, Next.js)
│   ├── components/
│   ├── pages/
│   ├── charts/               # Charts and statistics
│   └── styles/
│
├── contracts/                # Solidity or Vyper smart contracts
│   ├── TokenContract.sol
│   ├── SubscriptionManager.sol
│   └── AuditVault.sol
│
├── scripts/                  # Deployment and test scripts
├── docs/                     # Documentation (API description, README)
├── tests/                    # Test modules
└── .env                      # Environment variables (API keys, endpoints)`}
              </pre>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className={activeSection !== 'all' && activeSection !== 'frontend' ? 'hidden' : ''}>
            <CardHeader className="pb-2 bg-green-50">
              <CardTitle className="text-lg flex items-center">
                <Layout className="h-5 w-5 mr-2 text-green-600" />
                Frontend Architecture
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TooltipProvider>
                <div className="space-y-3">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-3 border rounded-lg flex items-center bg-green-50 hover:bg-green-100 cursor-help transition-colors">
                        <Globe className="h-5 w-5 mr-2 text-green-600" />
                        <div>
                          <h3 className="font-medium">User Interface Components</h3>
                          <p className="text-xs text-gray-500">React/Next.js based UI components</p>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-80">Includes dashboard, token management panels, audit forms, and profile settings</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-3 border rounded-lg flex items-center bg-green-50 hover:bg-green-100 cursor-help transition-colors">
                        <FileCode className="h-5 w-5 mr-2 text-green-600" />
                        <div>
                          <h3 className="font-medium">State Management</h3>
                          <p className="text-xs text-gray-500">Redux/Context API for app state</p>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-80">Manages user sessions, subscription state, and token balances in client state</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-3 border rounded-lg flex items-center bg-green-50 hover:bg-green-100 cursor-help transition-colors">
                        <Users className="h-5 w-5 mr-2 text-green-600" />
                        <div>
                          <h3 className="font-medium">Authentication Flow</h3>
                          <p className="text-xs text-gray-500">Login, registration, and wallet connection</p>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-80">Supports email/password, wallet-based login, and 2FA options</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </TooltipProvider>
            </CardContent>
          </Card>

          <Card className={activeSection !== 'all' && activeSection !== 'backend' ? 'hidden' : ''}>
            <CardHeader className="pb-2 bg-purple-50">
              <CardTitle className="text-lg flex items-center">
                <Server className="h-5 w-5 mr-2 text-purple-600" />
                Backend Services
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TooltipProvider>
                <div className="space-y-3">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-3 border rounded-lg flex items-center bg-purple-50 hover:bg-purple-100 cursor-help transition-colors">
                        <Database className="h-5 w-5 mr-2 text-purple-600" />
                        <div>
                          <h3 className="font-medium">Data Storage</h3>
                          <p className="text-xs text-gray-500">PostgreSQL & MongoDB solutions</p>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-80">Stores user profiles, transaction history, and subscription data with encryption</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-3 border rounded-lg flex items-center bg-purple-50 hover:bg-purple-100 cursor-help transition-colors">
                        <FileCode className="h-5 w-5 mr-2 text-purple-600" />
                        <div>
                          <h3 className="font-medium">API Services</h3>
                          <p className="text-xs text-gray-500">REST/GraphQL endpoints</p>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-80">Provides data access, business logic, and integration with blockchain services</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-3 border rounded-lg flex items-center bg-purple-50 hover:bg-purple-100 cursor-help transition-colors">
                        <Users className="h-5 w-5 mr-2 text-purple-600" />
                        <div>
                          <h3 className="font-medium">Authentication & Security</h3>
                          <p className="text-xs text-gray-500">JWT, quantum-resistant hashing</p>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-80">Secures data access with modern authentication methods and quantum-safe encryption</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </TooltipProvider>
            </CardContent>
          </Card>

          <Card className={activeSection !== 'all' && activeSection !== 'blockchain' ? 'hidden md:block' : ''}>
            <CardHeader className="pb-2 bg-amber-50">
              <CardTitle className="text-lg flex items-center">
                <Blocks className="h-5 w-5 mr-2 text-amber-600" />
                Blockchain Integration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TooltipProvider>
                <div className="space-y-3">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-3 border rounded-lg flex items-center bg-amber-50 hover:bg-amber-100 cursor-help transition-colors">
                        <FileCode className="h-5 w-5 mr-2 text-amber-600" />
                        <div>
                          <h3 className="font-medium">Smart Contracts</h3>
                          <p className="text-xs text-gray-500">Solidity contracts for business logic</p>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-80">Manages tokens, subscriptions, and audit records on the blockchain</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-3 border rounded-lg flex items-center bg-amber-50 hover:bg-amber-100 cursor-help transition-colors">
                        <Database className="h-5 w-5 mr-2 text-amber-600" />
                        <div>
                          <h3 className="font-medium">Token Economics</h3>
                          <p className="text-xs text-gray-500">ERC-20 implementation & management</p>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-80">Handles token distribution, staking, and rewards for platform usage</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-3 border rounded-lg flex items-center bg-amber-50 hover:bg-amber-100 cursor-help transition-colors">
                        <Globe className="h-5 w-5 mr-2 text-amber-600" />
                        <div>
                          <h3 className="font-medium">Web3 Connectivity</h3>
                          <p className="text-xs text-gray-500">Ethers.js/Web3.js integration</p>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-80">Connects frontend to blockchain through wallet providers and API services</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </TooltipProvider>
            </CardContent>
          </Card>

          <Card className={activeSection !== 'all' && activeSection !== 'blockchain' ? 'hidden' : ''}>
            <CardHeader className="pb-2 bg-amber-50">
              <CardTitle className="text-lg flex items-center">
                <Database className="h-5 w-5 mr-2 text-amber-600" />
                Database Schema
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-amber-800 mb-2">Users Table</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-amber-100">
                          <th className="border border-amber-200 px-3 py-2 text-left">Field</th>
                          <th className="border border-amber-200 px-3 py-2 text-left">Type</th>
                          <th className="border border-amber-200 px-3 py-2 text-left">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-amber-200 px-3 py-2">id</td>
                          <td className="border border-amber-200 px-3 py-2">UUID</td>
                          <td className="border border-amber-200 px-3 py-2">Primary key</td>
                        </tr>
                        <tr>
                          <td className="border border-amber-200 px-3 py-2">name</td>
                          <td className="border border-amber-200 px-3 py-2">String</td>
                          <td className="border border-amber-200 px-3 py-2">User's full name</td>
                        </tr>
                        <tr>
                          <td className="border border-amber-200 px-3 py-2">email</td>
                          <td className="border border-amber-200 px-3 py-2">String</td>
                          <td className="border border-amber-200 px-3 py-2">Contact email</td>
                        </tr>
                        <tr>
                          <td className="border border-amber-200 px-3 py-2">wallet_address</td>
                          <td className="border border-amber-200 px-3 py-2">String</td>
                          <td className="border border-amber-200 px-3 py-2">Ethereum wallet</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium text-amber-800 mb-2">Transactions Table</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-amber-100">
                          <th className="border border-amber-200 px-3 py-2 text-left">Field</th>
                          <th className="border border-amber-200 px-3 py-2 text-left">Type</th>
                          <th className="border border-amber-200 px-3 py-2 text-left">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-amber-200 px-3 py-2">id</td>
                          <td className="border border-amber-200 px-3 py-2">UUID</td>
                          <td className="border border-amber-200 px-3 py-2">Primary key</td>
                        </tr>
                        <tr>
                          <td className="border border-amber-200 px-3 py-2">user_id</td>
                          <td className="border border-amber-200 px-3 py-2">UUID</td>
                          <td className="border border-amber-200 px-3 py-2">Foreign key to users</td>
                        </tr>
                        <tr>
                          <td className="border border-amber-200 px-3 py-2">tx_hash</td>
                          <td className="border border-amber-200 px-3 py-2">String</td>
                          <td className="border border-amber-200 px-3 py-2">Blockchain transaction hash</td>
                        </tr>
                        <tr>
                          <td className="border border-amber-200 px-3 py-2">amount</td>
                          <td className="border border-amber-200 px-3 py-2">Decimal</td>
                          <td className="border border-amber-200 px-3 py-2">Transaction amount</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
