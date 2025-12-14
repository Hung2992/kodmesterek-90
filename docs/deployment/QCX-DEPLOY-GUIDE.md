# QCX Token Deployment Guide

## Prerequisites

1. **Node.js 18+** és **npm/yarn**
2. **Hardhat** telepítve: `npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox`
3. **Polygon Amoy testnet MATIC** faucetből: https://faucet.polygon.technology/
4. **Alchemy/Infura API kulcs** a Polygon hálózathoz
5. **Deployer wallet private key** (SOHA ne commitold!)

---

## 1. Projekt Setup

```bash
# Hardhat projekt inicializálás
npx hardhat init

# OpenZeppelin contracts telepítése
npm install @openzeppelin/contracts
```

---

## 2. Hardhat Config (hardhat.config.ts)

```typescript
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";

dotenv.config();

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    amoy: {
      url: process.env.POLYGON_AMOY_RPC || "https://rpc-amoy.polygon.technology",
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [process.env.DEPLOYER_PRIVATE_KEY] : [],
      chainId: 80002,
    },
    polygon: {
      url: process.env.POLYGON_MAINNET_RPC || "https://polygon-rpc.com",
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [process.env.DEPLOYER_PRIVATE_KEY] : [],
      chainId: 137,
    },
  },
  etherscan: {
    apiKey: {
      polygonAmoy: process.env.POLYGONSCAN_API_KEY || "",
      polygon: process.env.POLYGONSCAN_API_KEY || "",
    },
  },
};

export default config;
```

---

## 3. Deploy Script (scripts/deploy.ts)

```typescript
import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("=".repeat(50));
  console.log("QCX Token Deployment");
  console.log("=".repeat(50));
  console.log("Deployer address:", deployer.address);
  console.log("Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "MATIC");
  console.log("Network:", (await ethers.provider.getNetwork()).name);
  console.log("=".repeat(50));

  // Deploy QCXToken
  console.log("\n📦 Deploying QCXToken...");
  const QCXToken = await ethers.getContractFactory("QCXToken");
  const qcxToken = await QCXToken.deploy(deployer.address);
  
  await qcxToken.waitForDeployment();
  const contractAddress = await qcxToken.getAddress();
  
  console.log("✅ QCXToken deployed to:", contractAddress);
  console.log("🔗 Polygonscan:", `https://amoy.polygonscan.com/address/${contractAddress}`);

  // Save deployment info
  const deploymentInfo = {
    contractAddress,
    deployerAddress: deployer.address,
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    deployedAt: new Date().toISOString(),
    transactionHash: qcxToken.deploymentTransaction()?.hash,
  };

  const outputPath = path.join(__dirname, "../deployments");
  if (!fs.existsSync(outputPath)) {
    fs.mkdirSync(outputPath, { recursive: true });
  }

  fs.writeFileSync(
    path.join(outputPath, `qcx-${deploymentInfo.chainId}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n📝 Deployment info saved to deployments/");
  console.log("\n⚠️  FONTOS: Frissítsd a frontend config.ts fájlt:");
  console.log(`   QCX_TOKEN.address = "${contractAddress}"`);

  // Verify contract (optional)
  if (process.env.POLYGONSCAN_API_KEY) {
    console.log("\n🔍 Verifying contract on Polygonscan...");
    try {
      await run("verify:verify", {
        address: contractAddress,
        constructorArguments: [deployer.address],
      });
      console.log("✅ Contract verified!");
    } catch (error: any) {
      console.log("⚠️  Verification failed:", error.message);
    }
  }

  console.log("\n" + "=".repeat(50));
  console.log("🎉 DEPLOYMENT COMPLETE!");
  console.log("=".repeat(50));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

---

## 4. Environment Variables (.env)

```bash
# SOHA NE COMMITOLD EZEKET!
DEPLOYER_PRIVATE_KEY=your_private_key_here
POLYGON_AMOY_RPC=https://rpc-amoy.polygon.technology
POLYGON_MAINNET_RPC=https://polygon-rpc.com
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

---

## 5. Deploy Commands

```bash
# Compile contracts
npx hardhat compile

# Deploy to Amoy testnet
npx hardhat run scripts/deploy.ts --network amoy

# Deploy to Polygon mainnet (ÉLES!)
npx hardhat run scripts/deploy.ts --network polygon

# Verify contract
npx hardhat verify --network amoy <CONTRACT_ADDRESS> <ADMIN_ADDRESS>
```

---

## 6. Post-Deploy Checklist

- [ ] Contract cím kimásolva
- [ ] `src/lib/web3/config.ts` frissítve az új címmel
- [ ] Polygonscan-on verified a contract
- [ ] Initial token supply ellenőrizve
- [ ] Subscription prices tesztelve
- [ ] Frontend payment flow tesztelve

---

## 7. Frontend Config Update

```typescript
// src/lib/web3/config.ts
export const QCX_TOKEN = {
  name: 'Quantum Core X',
  symbol: 'QCX',
  decimals: 18,
  address: '0xYOUR_DEPLOYED_CONTRACT_ADDRESS' as `0x${string}`,
};
```

---

## Security Checklist

- [ ] Private key SOHA nem commitolva
- [ ] Multisig wallet használata mainnet admin-hoz
- [ ] Contract source verified Polygonscan-on
- [ ] RPC endpoint rate limiting engedélyezve
- [ ] Monitoring beállítva (Tenderly, OpenZeppelin Defender)
