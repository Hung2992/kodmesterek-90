
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Blocks, CodeBracket, Database, ArrowUp, ArrowDown } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export function MVPTokenIntegration() {
  return (
    <>
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Token Integration System</h2>
        <p className="text-gray-600 mb-4">
          The QuantumCreditX (QCX) token is integrated throughout the platform to enable secure transactions, rewards, and access control mechanisms.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Blocks className="h-5 w-5 mr-2 text-purple-600" />
              Token Flow Architecture
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 p-4 bg-purple-50 rounded-lg border border-purple-100">
              <h3 className="font-medium mb-3 text-purple-800">Core Token Functions</h3>
              
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="bg-purple-100 p-2 rounded-full mr-3">
                    <ArrowUp className="h-4 w-4 text-purple-800" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Token Acquisition</h4>
                    <p className="text-xs text-gray-600">Users can acquire QCX tokens through platform rewards, direct purchase, or staking activities</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="bg-purple-100 p-2 rounded-full mr-3">
                    <ArrowDown className="h-4 w-4 text-purple-800" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Token Utilization</h4>
                    <p className="text-xs text-gray-600">Spend tokens for subscriptions, premium features, or staking for governance rights</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="bg-purple-100 p-2 rounded-full mr-3">
                    <Database className="h-4 w-4 text-purple-800" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Token Storage</h4>
                    <p className="text-xs text-gray-600">Tokens stored in user wallets with secure backup and recovery options</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-4">
              <h3 className="font-medium mb-2">Token Details:</h3>
              <ul className="space-y-2">
                <li className="flex items-center">
                  <span className="w-24 text-sm font-medium">Name:</span>
                  <span>QuantumCreditX</span>
                </li>
                <li className="flex items-center">
                  <span className="w-24 text-sm font-medium">Symbol:</span>
                  <span>QCX</span>
                </li>
                <li className="flex items-center">
                  <span className="w-24 text-sm font-medium">Standard:</span>
                  <span>ERC-20</span>
                </li>
                <li className="flex items-center">
                  <span className="w-24 text-sm font-medium">Supply:</span>
                  <span>100,000,000 QCX</span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <CodeBracket className="h-5 w-5 mr-2 text-blue-600" />
              Web3 Integration Examples
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-gray-50 rounded-md font-mono text-sm overflow-x-auto mb-4">
              <h3 className="text-xs mb-2 text-gray-500">Token Balance Check (Ethers.js)</h3>
              <pre className="whitespace-pre-wrap text-xs">
{`import { ethers } from "ethers";

// Get QCX token balance
async function getTokenBalance(userAddress) {
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  const tokenContract = new ethers.Contract(
    QCX_CONTRACT_ADDRESS,
    QCX_ABI,
    provider
  );
  
  const balance = await tokenContract.balanceOf(userAddress);
  return ethers.utils.formatUnits(balance, 18); // Assuming 18 decimals
}`}
              </pre>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-md font-mono text-sm overflow-x-auto">
              <h3 className="text-xs mb-2 text-gray-500">Subscribe Using Tokens (Ethers.js)</h3>
              <pre className="whitespace-pre-wrap text-xs">
{`// Subscribe to a plan using QCX tokens
async function subscribeToPlan(planType) {
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  const signer = provider.getSigner();
  
  // 1. First approve subscription contract to spend tokens
  const tokenContract = new ethers.Contract(
    QCX_CONTRACT_ADDRESS,
    QCX_ABI,
    signer
  );
  
  const subscriptionContract = new ethers.Contract(
    SUBSCRIPTION_ADDRESS,
    SUBSCRIPTION_ABI,
    signer
  );
  
  // Get plan price
  const price = await subscriptionContract.getTokenPrice(planType);
  
  // Approve tokens
  const tx1 = await tokenContract.approve(SUBSCRIPTION_ADDRESS, price);
  await tx1.wait();
  
  // Subscribe
  const tx2 = await subscriptionContract.subscribeWithTokens(planType);
  await tx2.wait();
  
  return "Subscription successful!";
}`}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Separator className="my-6" />
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Database className="h-5 w-5 mr-2 text-green-600" />
            Token Economics Model
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-50 p-4 rounded-lg border border-green-100">
              <h3 className="font-medium mb-2 text-green-800">Token Distribution</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center justify-between">
                  <span>Platform Development:</span>
                  <span className="font-medium">30%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>User Rewards:</span>
                  <span className="font-medium">25%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Team & Advisors:</span>
                  <span className="font-medium">15%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Marketing:</span>
                  <span className="font-medium">10%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Liquidity Pool:</span>
                  <span className="font-medium">10%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Reserve Fund:</span>
                  <span className="font-medium">10%</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <h3 className="font-medium mb-2 text-blue-800">Token Utility</h3>
              <ul className="space-y-1 text-sm list-disc pl-5">
                <li>Pay for subscription services</li>
                <li>Access premium features</li>
                <li>Receive rewards for platform activity</li>
                <li>Staking for governance rights</li>
                <li>Validator incentives</li>
                <li>Trading and liquidity provision</li>
              </ul>
            </div>
            
            <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
              <h3 className="font-medium mb-2 text-amber-800">Token Release Schedule</h3>
              <ul className="space-y-1 text-sm">
                <li className="flex items-center justify-between">
                  <span>Initial Release:</span>
                  <span className="font-medium">20%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Month 3:</span>
                  <span className="font-medium">+10%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Month 6:</span>
                  <span className="font-medium">+15%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Month 12:</span>
                  <span className="font-medium">+20%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Month 18:</span>
                  <span className="font-medium">+15%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Month 24:</span>
                  <span className="font-medium">+20%</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="mt-6">
            <h3 className="font-medium mb-3">Token Ecosystem Benefits</h3>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-purple-100 text-purple-800">Security Incentives</Badge>
              <Badge className="bg-purple-100 text-purple-800">Validator Rewards</Badge>
              <Badge className="bg-purple-100 text-purple-800">Governance Participation</Badge>
              <Badge className="bg-purple-100 text-purple-800">Community Development</Badge>
              <Badge className="bg-purple-100 text-purple-800">Cross-Module Access</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
