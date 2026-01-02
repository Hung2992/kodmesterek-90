import { ethers, BrowserProvider, Contract } from "ethers";

// QCXReputation ABI
const REPUTATION_ABI = [
  // Read functions
  "function reputations(address) view returns (uint256 score, uint256 totalTrades, uint256 totalVolume, uint256 cancelCount, uint256 disputeCount, uint256 lastUpdateTime, bool slashed)",
  "function canList(address) view returns (bool)",
  "function canTrade(address) view returns (bool)",
  "function getScore(address) view returns (uint256)",
  "function getUserReputation(address) view returns (uint256 score, uint256 totalTrades, uint256 totalVolume, uint256 cancelCount, uint256 disputeCount, bool slashed, string tier)",
  "function minRepForListing() view returns (uint256)",
  "function minRepForTrading() view returns (uint256)",
  // Events
  "event ReputationUpdated(address indexed user, int256 change, uint256 newScore, string reason)",
  "event UserSlashed(address indexed user, uint256 slashAmount, string reason)"
];

export interface UserReputationInfo {
  score: bigint;
  totalTrades: bigint;
  totalVolume: bigint;
  cancelCount: bigint;
  disputeCount: bigint;
  slashed: boolean;
  tier: string;
  canList: boolean;
  canTrade: boolean;
}

export interface ReputationRequirements {
  minRepForListing: bigint;
  minRepForTrading: bigint;
}

export const getReputationContract = async (reputationAddress: string) => {
  if (!window.ethereum) throw new Error("MetaMask not found");
  
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new Contract(reputationAddress, REPUTATION_ABI, signer);
};

/**
 * Get user's full reputation info
 */
export const getUserReputationInfo = async (
  reputationAddress: string,
  userAddress: string
): Promise<UserReputationInfo> => {
  const contract = await getReputationContract(reputationAddress);
  
  const [repInfo, canList, canTrade] = await Promise.all([
    contract.getUserReputation(userAddress),
    contract.canList(userAddress),
    contract.canTrade(userAddress)
  ]);
  
  return {
    score: repInfo[0],
    totalTrades: repInfo[1],
    totalVolume: repInfo[2],
    cancelCount: repInfo[3],
    disputeCount: repInfo[4],
    slashed: repInfo[5],
    tier: repInfo[6],
    canList,
    canTrade
  };
};

/**
 * Get reputation requirements
 */
export const getReputationRequirements = async (
  reputationAddress: string
): Promise<ReputationRequirements> => {
  const contract = await getReputationContract(reputationAddress);
  
  const [minRepForListing, minRepForTrading] = await Promise.all([
    contract.minRepForListing(),
    contract.minRepForTrading()
  ]);
  
  return { minRepForListing, minRepForTrading };
};

/**
 * Get tier badge color
 */
export const getTierColor = (tier: string): string => {
  const colors: Record<string, string> = {
    Diamond: "from-cyan-400 to-blue-500",
    Platinum: "from-gray-300 to-gray-500",
    Gold: "from-yellow-400 to-amber-500",
    Silver: "from-gray-300 to-gray-400",
    Bronze: "from-amber-600 to-orange-700"
  };
  return colors[tier] || colors.Bronze;
};

/**
 * Get tier icon
 */
export const getTierIcon = (tier: string): string => {
  const icons: Record<string, string> = {
    Diamond: "💎",
    Platinum: "🏆",
    Gold: "🥇",
    Silver: "🥈",
    Bronze: "🥉"
  };
  return icons[tier] || "🥉";
};

/**
 * Calculate reputation progress to next tier
 */
export const getReputationProgress = (score: bigint): { 
  current: string; 
  next: string | null; 
  progress: number;
  toNextTier: number;
} => {
  const s = Number(score);
  
  if (s >= 1000) {
    return { current: "Diamond", next: null, progress: 100, toNextTier: 0 };
  }
  if (s >= 500) {
    return { current: "Platinum", next: "Diamond", progress: ((s - 500) / 500) * 100, toNextTier: 1000 - s };
  }
  if (s >= 250) {
    return { current: "Gold", next: "Platinum", progress: ((s - 250) / 250) * 100, toNextTier: 500 - s };
  }
  if (s >= 100) {
    return { current: "Silver", next: "Gold", progress: ((s - 100) / 150) * 100, toNextTier: 250 - s };
  }
  return { current: "Bronze", next: "Silver", progress: (s / 100) * 100, toNextTier: 100 - s };
};

/**
 * Format reputation score for display
 */
export const formatReputationScore = (score: bigint): string => {
  return Number(score).toLocaleString();
};

/**
 * Format volume for display
 */
export const formatVolume = (volume: bigint): string => {
  const eth = ethers.formatEther(volume);
  return Number(eth).toLocaleString(undefined, { maximumFractionDigits: 2 });
};
