
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CodeBracket, Database, Shield, FileCode } from 'lucide-react';

export function MVPSmartContracts() {
  return (
    <>
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Smart Contract Architecture</h2>
        <p className="text-gray-600 mb-4">
          The Quantum2025Mind AI platform utilizes several smart contracts to manage subscriptions, tokens, and secure auditing processes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Database className="h-5 w-5 mr-2 text-blue-600" />
              SubscriptionManager Contract
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-gray-50 rounded-md font-mono text-sm overflow-x-auto">
              <pre className="whitespace-pre-wrap">
{`pragma solidity ^0.8.0;

contract SubscriptionManager {
    struct Subscriber {
        address wallet;
        uint256 expiry;
        string plan;
    }

    mapping(address => Subscriber) public subscribers;

    function subscribe(string memory _plan) public payable {
        require(msg.value >= getPrice(_plan), "Insufficient funds");
        subscribers[msg.sender] = Subscriber(
            msg.sender, 
            block.timestamp + 30 days, 
            _plan
        );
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
}`}
              </pre>
            </div>
            
            <div className="mt-4">
              <h3 className="font-medium mb-2">Key Functions:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li><span className="font-semibold">subscribe()</span> - Purchase a subscription with plan selection</li>
                <li><span className="font-semibold">getPrice()</span> - Calculate the cost based on plan type</li>
                <li><span className="font-semibold">isActive()</span> - Check if a subscription is still valid</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <CodeBracket className="h-5 w-5 mr-2 text-purple-600" />
              QCXToken Contract
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-gray-50 rounded-md font-mono text-sm overflow-x-auto">
              <pre className="whitespace-pre-wrap">
{`pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract QCXToken is ERC20, Ownable {
    constructor(uint256 initialSupply) ERC20("QuantumCreditX", "QCX") {
        _mint(msg.sender, initialSupply);
    }
    
    // Special function for rewarding users of the quantum platform
    function reward(address user, uint256 amount) public onlyOwner {
        _mint(user, amount);
    }
    
    // Burning function for subscription payments
    function burnFrom(address account, uint256 amount) public onlyOwner {
        _burn(account, amount);
    }
}`}
              </pre>
            </div>
            
            <div className="mt-4">
              <h3 className="font-medium mb-2">Features:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Standard ERC-20 token with custom reward/burn functions</li>
                <li>Used for payments within the Quantum ecosystem</li>
                <li>Owner-managed reward distribution system</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Shield className="h-5 w-5 mr-2 text-green-600" />
            AuditVault Contract
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-gray-50 rounded-md font-mono text-sm overflow-x-auto">
            <pre className="whitespace-pre-wrap">
{`pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/AccessControl.sol";

contract AuditVault is AccessControl {
    bytes32 public constant AUDITOR_ROLE = keccak256("AUDITOR_ROLE");
    
    struct AuditRecord {
        address submitter;
        bytes32 documentHash;
        uint256 timestamp;
        string metadataURI;
        bool verified;
    }
    
    mapping(bytes32 => AuditRecord) public auditRecords;
    
    event AuditSubmitted(bytes32 indexed documentHash, address indexed submitter);
    event AuditVerified(bytes32 indexed documentHash, address indexed auditor);
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }
    
    function submitAudit(bytes32 _documentHash, string calldata _metadataURI) 
        public returns (bytes32) 
    {
        auditRecords[_documentHash] = AuditRecord({
            submitter: msg.sender,
            documentHash: _documentHash,
            timestamp: block.timestamp,
            metadataURI: _metadataURI,
            verified: false
        });
        
        emit AuditSubmitted(_documentHash, msg.sender);
        return _documentHash;
    }
    
    function verifyAudit(bytes32 _documentHash) 
        public onlyRole(AUDITOR_ROLE) 
    {
        require(auditRecords[_documentHash].submitter != address(0), "Audit doesn't exist");
        require(!auditRecords[_documentHash].verified, "Already verified");
        
        auditRecords[_documentHash].verified = true;
        emit AuditVerified(_documentHash, msg.sender);
    }
    
    function getAuditRecord(bytes32 _documentHash) 
        public view returns (AuditRecord memory) 
    {
        return auditRecords[_documentHash];
    }
}`}
            </pre>
          </div>
          
          <div className="mt-4">
            <h3 className="font-medium mb-2">Security Features:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Role-based access control for audit verification</li>
              <li>Immutable audit trail of all submitted documents</li>
              <li>Verified status for audited documents</li>
              <li>Metadata URI support for off-chain data storage</li>
            </ul>
          </div>
        </CardContent>
      </Card>
      
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
        <h3 className="font-medium mb-2 flex items-center">
          <FileCode className="h-5 w-5 mr-2 text-blue-600" />
          Contract Deployment & Integration
        </h3>
        <p className="text-sm text-gray-700 mb-3">
          These smart contracts will be deployed to the Ethereum testnet (Sepolia or Goerli) for initial testing, 
          and then to Polygon or Ethereum mainnet for production. The frontend will interact with these contracts 
          using Web3.js or Ethers.js libraries.
        </p>
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-blue-100 text-blue-800">Ethereum</Badge>
          <Badge className="bg-blue-100 text-blue-800">Polygon</Badge>
          <Badge className="bg-blue-100 text-blue-800">Solidity</Badge>
          <Badge className="bg-blue-100 text-blue-800">Web3.js</Badge>
          <Badge className="bg-blue-100 text-blue-800">Ethers.js</Badge>
        </div>
      </div>
    </>
  );
}
