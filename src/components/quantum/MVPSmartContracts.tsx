
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Code, Database, Shield, FileCode } from 'lucide-react';

export function MVPSmartContracts() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-2">Smart Contract Architecture</h2>
        <p className="text-gray-500 mb-4">
          Quantum2025Mind AI leverages secure, auditable smart contracts for token management,
          subscription services, and audit trails.
        </p>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-medium flex items-center mb-3">
                <Code className="h-5 w-5 mr-2 text-purple-600" />
                SubscriptionManager Contract
              </h3>
              
              <div className="bg-gray-50 p-4 rounded overflow-x-auto">
                <pre className="text-sm text-gray-800">
                  <code>{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract SubscriptionManager {
    struct Subscriber {
        address wallet;
        uint256 expiry;
        string plan;
    }

    mapping(address => Subscriber) public subscribers;

    function subscribe(string memory _plan) public payable {
        require(msg.value >= getPrice(_plan), "Insufficient funds");
        subscribers[msg.sender] = Subscriber({
            wallet: msg.sender,
            expiry: block.timestamp + 30 days,
            plan: _plan
        });
        // Additional logic for payment processing
    }

    function getPrice(string memory _plan) public pure returns (uint256) {
        if (keccak256(bytes(_plan)) == keccak256("Pro")) 
            return 0.05 ether;
        if (keccak256(bytes(_plan)) == keccak256("Enterprise")) 
            return 0.1 ether;
        return 0.01 ether; // Basic
    }

    function isActive(address _user) public view returns (bool) {
        return subscribers[_user].expiry > block.timestamp;
    }
}`}</code>
                </pre>
              </div>
              
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge>Ethereum</Badge>
                <Badge>Solidity 0.8+</Badge>
                <Badge>Subscription</Badge>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-medium flex items-center mb-3">
                <Database className="h-5 w-5 mr-2 text-blue-600" />
                AuditVault Contract
              </h3>
              
              <div className="bg-gray-50 p-4 rounded overflow-x-auto">
                <pre className="text-sm text-gray-800">
                  <code>{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract AuditVault {
    struct AuditRecord {
        address submitter;
        string documentHash;
        uint256 timestamp;
        string encryptionType;
    }
    
    AuditRecord[] public records;
    mapping(string => bool) public hashExists;
    
    event RecordAdded(address indexed submitter, string documentHash, uint256 indexed timestamp);
    
    function addRecord(string memory _documentHash, string memory _encryptionType) public {
        require(!hashExists[_documentHash], "Document already exists");
        
        records.push(AuditRecord({
            submitter: msg.sender,
            documentHash: _documentHash,
            timestamp: block.timestamp,
            encryptionType: _encryptionType
        }));
        
        hashExists[_documentHash] = true;
        emit RecordAdded(msg.sender, _documentHash, block.timestamp);
    }
    
    function getRecordCount() public view returns (uint256) {
        return records.length;
    }
    
    function verifyRecord(string memory _documentHash) public view returns (bool, uint256) {
        if (!hashExists[_documentHash]) return (false, 0);
        
        for (uint i = 0; i < records.length; i++) {
            if (keccak256(bytes(records[i].documentHash)) == keccak256(bytes(_documentHash))) {
                return (true, records[i].timestamp);
            }
        }
        
        return (false, 0);
    }
}`}</code>
                </pre>
              </div>
              
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge>Audit Trail</Badge>
                <Badge>Document Verification</Badge>
                <Badge>Timestamping</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="mb-8">
          <h3 className="text-lg font-medium mb-4">Interaction Pattern</h3>
          <div className="relative">
            <div className="absolute left-3 top-0 h-full w-0.5 bg-blue-200"></div>
            <div className="ml-8 space-y-6 relative">
              <div className="relative">
                <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-blue-500"></div>
                <div>
                  <h4 className="font-medium">1. Client Authentication</h4>
                  <p className="text-sm text-gray-500 mt-1">
                    Secure wallet connection (MetaMask, WalletConnect) with signature verification
                  </p>
                </div>
              </div>
              
              <div className="relative">
                <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-blue-500"></div>
                <div>
                  <h4 className="font-medium">2. Subscription Management</h4>
                  <p className="text-sm text-gray-500 mt-1">
                    Selection of service tier and payment processing through SubscriptionManager
                  </p>
                </div>
              </div>
              
              <div className="relative">
                <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-blue-500"></div>
                <div>
                  <h4 className="font-medium">3. Service Access</h4>
                  <p className="text-sm text-gray-500 mt-1">
                    Access controlled by subscription status, triggering API access tokens
                  </p>
                </div>
              </div>
              
              <div className="relative">
                <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-blue-500"></div>
                <div>
                  <h4 className="font-medium">4. Audit Recording</h4>
                  <p className="text-sm text-gray-500 mt-1">
                    All transactions and important actions are hashed and recorded on-chain
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <Separator className="my-8" />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Contract Security Measures</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-green-100 bg-green-50 p-4 rounded-md">
              <div className="flex items-center mb-2">
                <Shield className="h-5 w-5 text-green-600 mr-2" />
                <h4 className="font-medium">Access Control</h4>
              </div>
              <p className="text-sm">
                Role-based permissions system using OpenZeppelin's AccessControl for admin functions
              </p>
            </div>
            
            <div className="border border-blue-100 bg-blue-50 p-4 rounded-md">
              <div className="flex items-center mb-2">
                <FileCode className="h-5 w-5 text-blue-600 mr-2" />
                <h4 className="font-medium">Code Auditing</h4>
              </div>
              <p className="text-sm">
                Regular third-party security audits from Certik, Hacken, or Quantstamp
              </p>
            </div>
            
            <div className="border border-amber-100 bg-amber-50 p-4 rounded-md">
              <div className="flex items-center mb-2">
                <Database className="h-5 w-5 text-amber-600 mr-2" />
                <h4 className="font-medium">Upgrade Pattern</h4>
              </div>
              <p className="text-sm">
                Proxy pattern for contract upgradability with time-locked admin controls
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
