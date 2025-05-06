
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code, FileCode, Database, Blocks } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

export function MVPTokenIntegration() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-2">Token Integration</h2>
        <p className="text-gray-500 mb-4">
          Quantum2025Mind AI implements a seamless token integration system for subscription management,
          service access, and ecosystem incentives.
        </p>
        
        <Tabs defaultValue="web3-client">
          <TabsList className="mb-4">
            <TabsTrigger value="web3-client">Web3 Client Integration</TabsTrigger>
            <TabsTrigger value="token-model">Token Economics</TabsTrigger>
            <TabsTrigger value="api">API Integration</TabsTrigger>
          </TabsList>
          
          <TabsContent value="web3-client" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-medium flex items-center mb-4">
                  <Code className="h-5 w-5 mr-2 text-purple-600" />
                  Web3 Integration with ethers.js
                </h3>
                
                <div className="bg-gray-50 p-4 rounded overflow-x-auto">
                  <pre className="text-sm text-gray-800">
                    <code>{`// Initialize provider and contract
import { ethers } from "ethers";
import SubscriptionManagerABI from "./abi/SubscriptionManager.json";

// Connect to the user's wallet
async function connectWallet() {
  if (window.ethereum) {
    try {
      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      return { accounts, signer };
    } catch (error) {
      console.error("User denied account access");
      return null;
    }
  } else {
    console.error("Ethereum wallet not detected");
    return null;
  }
}

// Subscribe to a plan
async function subscribe(planName) {
  const { signer } = await connectWallet();
  if (!signer) return;
  
  const contractAddress = "0xYourContractAddress";
  const contract = new ethers.Contract(contractAddress, SubscriptionManagerABI, signer);
  
  try {
    // Get price for the plan
    const planPrice = await contract.getPrice(planName);
    
    // Execute subscription transaction
    const tx = await contract.subscribe(planName, { value: planPrice });
    await tx.wait();
    
    console.log("Subscription successful!");
    return tx.hash;
  } catch (error) {
    console.error("Subscription failed:", error);
    return null;
  }
}

// Check if the user has an active subscription
async function checkSubscription() {
  const { accounts, signer } = await connectWallet();
  if (!signer || !accounts.length) return false;
  
  const contractAddress = "0xYourContractAddress";
  const contract = new ethers.Contract(contractAddress, SubscriptionManagerABI, signer);
  
  try {
    const isActive = await contract.isActive(accounts[0]);
    return isActive;
  } catch (error) {
    console.error("Failed to check subscription:", error);
    return false;
  }
}`}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-lg font-medium flex items-center mb-3">
                    <FileCode className="h-5 w-5 mr-2 text-blue-600" />
                    React Component Example
                  </h3>
                  
                  <div className="bg-gray-50 p-4 rounded overflow-x-auto">
                    <pre className="text-sm text-gray-800">
                      <code>{`import React, { useState, useEffect } from 'react';
import { subscribe, checkSubscription } from '../utils/web3';

const SubscriptionComponent = () => {
  const [loading, setLoading] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('Basic');
  
  useEffect(() => {
    const checkUserSubscription = async () => {
      const status = await checkSubscription();
      setIsSubscribed(status);
    };
    
    checkUserSubscription();
  }, []);
  
  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const result = await subscribe(selectedPlan);
      if (result) {
        setIsSubscribed(true);
        alert("Successfully subscribed!");
      }
    } catch (err) {
      console.error(err);
      alert("Subscription failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="subscription-container">
      <h2>Choose Your Plan</h2>
      
      <div className="plan-selector">
        <select 
          value={selectedPlan}
          onChange={(e) => setSelectedPlan(e.target.value)}
          disabled={isSubscribed}
        >
          <option value="Basic">Basic - 0.01 ETH</option>
          <option value="Pro">Pro - 0.05 ETH</option>
          <option value="Enterprise">Enterprise - 0.1 ETH</option>
        </select>
      </div>
      
      <button 
        onClick={handleSubscribe} 
        disabled={loading || isSubscribed}
      >
        {loading ? "Processing..." : isSubscribed ? "Subscribed" : "Subscribe Now"}
      </button>
      
      {isSubscribed && (
        <div className="success-message">
          You have an active subscription!
        </div>
      )}
    </div>
  );
};

export default SubscriptionComponent;`}</code>
                    </pre>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-lg font-medium flex items-center mb-3">
                    <Blocks className="h-5 w-5 mr-2 text-green-600" />
                    QCX Token Integration
                  </h3>
                  
                  <div className="bg-gray-50 p-4 rounded overflow-x-auto">
                    <pre className="text-sm text-gray-800">
                      <code>{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract QuantumCreditX is ERC20, Ownable {
    // Token price in ETH
    uint256 public tokenPrice = 0.0001 ether;
    
    // Max supply
    uint256 public constant MAX_SUPPLY = 1000000000 * 10**18; // 1 billion tokens
    
    // Service fees in QCX tokens
    mapping(string => uint256) public serviceFees;
    
    constructor() ERC20("QuantumCreditX", "QCX") {
        // Initial allocation
        _mint(msg.sender, 100000000 * 10**18); // 100M tokens to treasury
        
        // Set initial service fees
        serviceFees["DataAccess"] = 10 * 10**18;       // 10 QCX
        serviceFees["AuditRequest"] = 50 * 10**18;     // 50 QCX
        serviceFees["EncryptionService"] = 25 * 10**18; // 25 QCX
    }
    
    function buyTokens() public payable {
        require(msg.value > 0, "Send ETH to buy tokens");
        uint256 tokensToMint = (msg.value * 10**18) / tokenPrice;
        require(totalSupply() + tokensToMint <= MAX_SUPPLY, "Exceeds max supply");
        
        _mint(msg.sender, tokensToMint);
    }
    
    function useService(string memory serviceName) public {
        uint256 fee = serviceFees[serviceName];
        require(fee > 0, "Service not found");
        require(balanceOf(msg.sender) >= fee, "Insufficient QCX balance");
        
        // Transfer tokens to treasury
        _transfer(msg.sender, owner(), fee);
        
        // Service access logic would be triggered here or via events
        emit ServiceUsed(msg.sender, serviceName, fee);
    }
    
    function updateServiceFee(string memory serviceName, uint256 newFee) public onlyOwner {
        serviceFees[serviceName] = newFee;
    }
    
    // Events
    event ServiceUsed(address indexed user, string serviceName, uint256 fee);
}`}</code>
                    </pre>
                  </div>
                  
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge>ERC20</Badge>
                    <Badge>OpenZeppelin</Badge>
                    <Badge>Utility Token</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="token-model">
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-medium mb-4">QuantumCreditX (QCX) Token Economic Model</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h4 className="font-medium text-purple-800 mb-2">Token Distribution</h4>
                    <ul className="list-disc pl-5 space-y-2">
                      <li>Initial Supply: 100M QCX (10%)</li>
                      <li>Reserve Pool: 300M QCX (30%)</li>
                      <li>Ecosystem Growth: 200M QCX (20%)</li>
                      <li>Team & Advisors: 150M QCX (15%)</li>
                      <li>Community & Marketing: 150M QCX (15%)</li>
                      <li>Public Sale: 100M QCX (10%)</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-blue-800 mb-2">Token Utility</h4>
                    <ul className="list-disc pl-5 space-y-2">
                      <li>Access to premium features</li>
                      <li>Payment for services within ecosystem</li>
                      <li>Staking for governance rights</li>
                      <li>Fee discounts (holding tiers)</li>
                      <li>Cross-module service access</li>
                    </ul>
                  </div>
                </div>
                
                <div className="mb-6">
                  <h4 className="font-medium text-green-800 mb-2">Token Value Mechanisms</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-green-100 bg-green-50 p-4 rounded">
                      <h5 className="font-medium mb-1">Token Burning</h5>
                      <p className="text-sm">
                        10% of all fees collected are permanently burned to create deflationary pressure
                      </p>
                    </div>
                    
                    <div className="border border-blue-100 bg-blue-50 p-4 rounded">
                      <h5 className="font-medium mb-1">Staking Rewards</h5>
                      <p className="text-sm">
                        5% APY for staking tokens in the security validation pool
                      </p>
                    </div>
                    
                    <div className="border border-purple-100 bg-purple-50 p-4 rounded">
                      <h5 className="font-medium mb-1">Governance Voting</h5>
                      <p className="text-sm">
                        Staked tokens provide voting rights for protocol upgrades
                      </p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">Integration with Lovable Ecosystem</h4>
                  <p className="text-gray-600 mb-4">
                    QCX will be exchangeable with LovableCoin (LOV) at specialized rates when the wider
                    ecosystem launches in 2025. This creates a pathway for early QCX holders to participate
                    in the broader Lovable Nation infrastructure.
                  </p>
                  
                  <div className="flex justify-center">
                    <div className="max-w-lg w-full bg-gray-50 p-4 rounded">
                      <pre className="text-sm text-gray-800">
                        <code>{`// Future bridge contract (conceptual)
function bridgeToLovable(uint256 qcxAmount) public {
    require(qcxToken.balanceOf(msg.sender) >= qcxAmount, 
            "Insufficient QCX balance");
            
    // Current exchange rate (example: 5 QCX = 1 LOV)
    uint256 lovAmount = qcxAmount / 5;
    
    // Transfer QCX from user to bridge contract
    qcxToken.transferFrom(msg.sender, address(this), qcxAmount);
    
    // Mint new LOV tokens to the user
    lovToken.mint(msg.sender, lovAmount);
    
    emit TokensBridged(msg.sender, qcxAmount, lovAmount);
}`}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="api">
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-medium flex items-center mb-4">
                  <Database className="h-5 w-5 mr-2 text-indigo-600" />
                  Token-Based API Access System
                </h3>
                
                <div className="mb-6">
                  <h4 className="font-medium text-gray-800 mb-2">Authentication Flow</h4>
                  <div className="relative mb-8">
                    <div className="absolute left-3 top-0 h-full w-0.5 bg-indigo-200"></div>
                    
                    <div className="ml-8 space-y-6 relative">
                      <div className="relative">
                        <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-indigo-500"></div>
                        <div>
                          <h5 className="font-medium">1. Wallet Authentication</h5>
                          <p className="text-sm text-gray-500 mt-1">
                            User connects their Web3 wallet and signs a message to prove ownership
                          </p>
                        </div>
                      </div>
                      
                      <div className="relative">
                        <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-indigo-500"></div>
                        <div>
                          <h5 className="font-medium">2. Token Verification</h5>
                          <p className="text-sm text-gray-500 mt-1">
                            Backend verifies QCX token balance or active subscription via smart contract
                          </p>
                        </div>
                      </div>
                      
                      <div className="relative">
                        <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-indigo-500"></div>
                        <div>
                          <h5 className="font-medium">3. JWT Token Issuance</h5>
                          <p className="text-sm text-gray-500 mt-1">
                            Backend generates a short-lived JWT for API access based on subscription tier
                          </p>
                        </div>
                      </div>
                      
                      <div className="relative">
                        <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-indigo-500"></div>
                        <div>
                          <h5 className="font-medium">4. API Request Authorization</h5>
                          <p className="text-sm text-gray-500 mt-1">
                            JWT token is included in API requests to authorize access based on tier
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-800 mb-3">Node.js Auth Middleware</h4>
                    <div className="bg-gray-50 p-4 rounded overflow-x-auto">
                      <pre className="text-sm text-gray-800">
                        <code>{`// auth.middleware.js
const jwt = require('jsonwebtoken');
const Web3 = require('web3');
const ethers = require('ethers');
const { JWT_SECRET } = process.env;

// ABI for subscription contract
const subscriptionABI = require('./abis/SubscriptionManager.json');
const subscriptionAddress = '0xContractAddress';

// Initialize web3
const web3 = new Web3('https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY');
const contract = new web3.eth.Contract(subscriptionABI, subscriptionAddress);

// Middleware to verify token
exports.verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(403).json({ message: 'No token provided' });
    }
    
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      req.userId = decoded.id;
      req.tier = decoded.tier;
      next();
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to authenticate token' });
  }
};

// Generate token after wallet authentication
exports.generateToken = async (req, res) => {
  try {
    const { walletAddress, signature, message } = req.body;
    
    // Verify the signature
    const signerAddress = ethers.utils.verifyMessage(message, signature);
    
    if (signerAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return res.status(401).json({ message: 'Invalid signature' });
    }
    
    // Check subscription status
    const isActive = await contract.methods.isActive(walletAddress).call();
    if (!isActive) {
      return res.status(403).json({ message: 'No active subscription' });
    }
    
    // Get subscription details
    const subscriber = await contract.methods.subscribers(walletAddress).call();
    const tier = subscriber.plan;
    
    // Generate token
    const token = jwt.sign(
      { id: walletAddress, tier }, 
      JWT_SECRET, 
      { expiresIn: '24h' }
    );
    
    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json({ message: 'Error generating token', error: error.message });
  }
};`}</code>
                      </pre>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-800 mb-3">API Rate Limiting by Tier</h4>
                    <div className="bg-gray-50 p-4 rounded overflow-x-auto mb-4">
                      <pre className="text-sm text-gray-800">
                        <code>{`// rate-limiter.js
const rateLimit = require("express-rate-limit");
const RedisStore = require("rate-limit-redis");
const Redis = require("ioredis");

const redisClient = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT
});

// Define limits by subscription tier
const RATE_LIMITS = {
  Basic: { windowMs: 15 * 60 * 1000, max: 50 },     // 50 requests per 15 minutes
  Pro: { windowMs: 15 * 60 * 1000, max: 200 },      // 200 requests per 15 minutes
  Enterprise: { windowMs: 15 * 60 * 1000, max: 500 } // 500 requests per 15 minutes
};

// Dynamic rate limiter based on subscription tier
exports.dynamicRateLimiter = (req, res, next) => {
  const tier = req.tier || 'Basic'; // Default to Basic if no tier
  const limit = RATE_LIMITS[tier];

  const limiter = rateLimit({
    store: new RedisStore({
      // Use client's wallet address as key prefix
      prefix: \`rate-limit:\${req.userId}:\`,
      client: redisClient
    }),
    windowMs: limit.windowMs,
    max: limit.max,
    message: {
      status: 429,
      message: \`Rate limit exceeded. Upgrade your subscription for higher limits.\`
    }
  });

  limiter(req, res, next);
};`}</code>
                      </pre>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded overflow-x-auto">
                      <pre className="text-sm text-gray-800">
                        <code>{`// API endpoint example using the middleware
const express = require('express');
const router = express.Router();
const { verifyToken } = require('./auth.middleware');
const { dynamicRateLimiter } = require('./rate-limiter');

// Protected route with token verification and rate limiting
router.get('/api/secure-data', 
  verifyToken,           // First verify the JWT token
  dynamicRateLimiter,    // Then apply rate limiting based on tier
  async (req, res) => {
    try {
      // Service-specific authorization
      if (req.tier === 'Basic' && req.query.dataType === 'premium') {
        return res.status(403).json({ 
          message: 'Upgrade to Pro or Enterprise for premium data' 
        });
      }
      
      // Process the request based on tier
      const data = await getSecureData(req.query, req.tier);
      res.status(200).json({ data });
    } catch (error) {
      res.status(500).json({ 
        message: 'Error fetching data',
        error: error.message 
      });
    }
  }
);

module.exports = router;`}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
