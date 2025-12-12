// ERC20 Token ABI (minimal interface for transfers)
export const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event Approval(address indexed owner, address indexed spender, uint256 value)'
];

// Subscription Manager Contract ABI
export const SUBSCRIPTION_MANAGER_ABI = [
  'function subscribe(string plan, uint256 duration) payable',
  'function subscribeWithToken(address token, string plan, uint256 duration)',
  'function isActive(address user) view returns (bool)',
  'function getSubscription(address user) view returns (string plan, uint256 expiresAt, bool active)',
  'function getPrice(string plan, uint256 duration) view returns (uint256)',
  'event Subscribed(address indexed user, string plan, uint256 expiresAt)',
  'event SubscriptionCanceled(address indexed user)'
];

// Payment receiver address (your wallet to receive QCX payments)
export const PAYMENT_RECEIVER = '0x0000000000000000000000000000000000000000' as `0x${string}`;
