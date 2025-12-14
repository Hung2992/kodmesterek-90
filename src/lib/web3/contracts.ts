// ERC20 Token ABI (minimal interface for transfers and approvals)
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

// QCX Token Contract ABI (subscription functions)
export const QCX_CONTRACT_ABI = [
  // ERC20 standard
  ...ERC20_ABI,
  // Subscription functions
  'function purchaseSubscription(uint8 tier, bool yearly) external',
  'function hasActiveSubscription(address user) view returns (bool)',
  'function getSubscription(address user) view returns (uint8 tier, uint256 expiresAt, bool active)',
  'function getPrice(uint8 tier, bool yearly) view returns (uint256)',
  'function monthlyPrices(uint8 tier) view returns (uint256)',
  'function yearlyPrices(uint8 tier) view returns (uint256)',
  // Events
  'event SubscriptionPurchased(address indexed user, uint8 tier, uint256 amount, uint256 expiresAt, bool isYearly)',
  'event SubscriptionUpdated(address indexed user, uint8 oldTier, uint8 newTier, uint256 oldExpiresAt, uint256 newExpiresAt)',
  'event SubscriptionPayment(address indexed user, address indexed receiver, uint256 amount, uint8 tier, bool isYearly)'
];

// Payment receiver address (your wallet to receive QCX payments - legacy, now in contract)
export const PAYMENT_RECEIVER = '0x0000000000000000000000000000000000000000' as `0x${string}`;
