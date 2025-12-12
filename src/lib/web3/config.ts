// Web3 Configuration for Polygon Network
export const POLYGON_CHAIN_ID = 137;
export const POLYGON_TESTNET_CHAIN_ID = 80001; // Mumbai testnet

export const POLYGON_MAINNET = {
  chainId: POLYGON_CHAIN_ID,
  name: 'Polygon',
  currency: 'MATIC',
  explorerUrl: 'https://polygonscan.com',
  rpcUrl: 'https://polygon-rpc.com'
};

export const POLYGON_TESTNET = {
  chainId: POLYGON_TESTNET_CHAIN_ID,
  name: 'Polygon Mumbai',
  currency: 'MATIC',
  explorerUrl: 'https://mumbai.polygonscan.com',
  rpcUrl: 'https://rpc-mumbai.maticvigil.com'
};

// Use testnet for development
export const ACTIVE_CHAIN = POLYGON_TESTNET;

// QCX Token Configuration
export const QCX_TOKEN = {
  name: 'QuantumCreditX',
  symbol: 'QCX',
  decimals: 18,
  // Deploy your token and add the address here
  address: '0x0000000000000000000000000000000000000000' as `0x${string}`,
};

// Subscription prices in QCX tokens
export const SUBSCRIPTION_PRICES = {
  basic: {
    monthly: 10,
    yearly: 100,
    name: 'Basic',
    features: ['5 projektek', 'Email támogatás', 'Alap analitika']
  },
  pro: {
    monthly: 25,
    yearly: 250,
    name: 'Pro',
    features: ['Korlátlan projekt', 'Prioritás támogatás', 'Haladó analitika', 'API hozzáférés']
  },
  enterprise: {
    monthly: 100,
    yearly: 1000,
    name: 'Enterprise',
    features: ['Minden Pro funkció', 'Dedikált támogatás', 'Egyedi integrációk', 'SLA garancia']
  }
} as const;

export type SubscriptionTier = keyof typeof SUBSCRIPTION_PRICES;
export type BillingPeriod = 'monthly' | 'yearly';
