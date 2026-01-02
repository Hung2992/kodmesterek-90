import { ethers, BrowserProvider, Contract } from "ethers";

// QCXStaking ABI (essential functions only)
const STAKING_ABI = [
  // Read functions
  "function users(address) view returns (uint256 amount, uint256 rewardDebt, uint256 lockUntil, uint256 lockMultiplier, uint256 lastStakeTime)",
  "function totalStaked() view returns (uint256)",
  "function accRewardPerShare() view returns (uint256)",
  "function minStakeForAccess() view returns (uint256)",
  "function silverThreshold() view returns (uint256)",
  "function goldThreshold() view returns (uint256)",
  "function bronzeFeeBps() view returns (uint256)",
  "function silverFeeBps() view returns (uint256)",
  "function goldFeeBps() view returns (uint256)",
  "function lockOptions(uint256) view returns (uint256 duration, uint256 multiplier, bool enabled)",
  "function lockOptionCount() view returns (uint256)",
  "function hasAccess(address) view returns (bool)",
  "function isUnlocked(address) view returns (bool)",
  "function getUserFeeTier(address) view returns (uint256 feeBps, string tierName)",
  "function getFeeBps(address) view returns (uint256)",
  "function pendingRewards(address) view returns (uint256)",
  "function getUserInfo(address) view returns (uint256 stakedAmount, uint256 pendingReward, uint256 lockUntil, uint256 lockMultiplier, uint256 feeBps, string tier)",
  // Write functions
  "function stake(uint256 amount, uint256 lockId)",
  "function unstake(uint256 amount)",
  "function claimRewards()",
  "function extendLock(uint256 lockId)",
  // Events
  "event Staked(address indexed user, uint256 amount, uint256 lockId, uint256 lockUntil)",
  "event Unstaked(address indexed user, uint256 amount)",
  "event RewardsClaimed(address indexed user, uint256 amount)",
  "event TierUpdated(address indexed user, string tier, uint256 feeBps)"
];

// ERC20 ABI for approvals
const ERC20_ABI = [
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)"
];

export interface StakingUserInfo {
  stakedAmount: bigint;
  pendingReward: bigint;
  lockUntil: bigint;
  lockMultiplier: bigint;
  feeBps: bigint;
  tier: string;
}

export interface LockOption {
  id: number;
  duration: bigint;
  multiplier: bigint;
  enabled: boolean;
  label: string;
}

export interface StakingStats {
  totalStaked: bigint;
  silverThreshold: bigint;
  goldThreshold: bigint;
  minStakeForAccess: bigint;
  bronzeFeeBps: bigint;
  silverFeeBps: bigint;
  goldFeeBps: bigint;
}

export const getStakingContract = async (stakingAddress: string) => {
  if (!window.ethereum) throw new Error("MetaMask not found");
  
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new Contract(stakingAddress, STAKING_ABI, signer);
};

export const getQCXContract = async (qcxAddress: string) => {
  if (!window.ethereum) throw new Error("MetaMask not found");
  
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new Contract(qcxAddress, ERC20_ABI, signer);
};

/**
 * Get user staking information
 */
export const getUserStakingInfo = async (
  stakingAddress: string,
  userAddress: string
): Promise<StakingUserInfo> => {
  const contract = await getStakingContract(stakingAddress);
  const info = await contract.getUserInfo(userAddress);
  
  return {
    stakedAmount: info[0],
    pendingReward: info[1],
    lockUntil: info[2],
    lockMultiplier: info[3],
    feeBps: info[4],
    tier: info[5]
  };
};

/**
 * Get all lock options
 */
export const getLockOptions = async (stakingAddress: string): Promise<LockOption[]> => {
  const contract = await getStakingContract(stakingAddress);
  const count = await contract.lockOptionCount();
  
  const options: LockOption[] = [];
  const labels = ["No Lock", "30 Days", "90 Days", "180 Days", "1 Year"];
  
  for (let i = 0; i < count; i++) {
    const opt = await contract.lockOptions(i);
    options.push({
      id: i,
      duration: opt[0],
      multiplier: opt[1],
      enabled: opt[2],
      label: labels[i] || `${Number(opt[0]) / 86400} days`
    });
  }
  
  return options.filter(o => o.enabled);
};

/**
 * Get staking contract stats
 */
export const getStakingStats = async (stakingAddress: string): Promise<StakingStats> => {
  const contract = await getStakingContract(stakingAddress);
  
  const [totalStaked, silverThreshold, goldThreshold, minStakeForAccess, bronzeFeeBps, silverFeeBps, goldFeeBps] = await Promise.all([
    contract.totalStaked(),
    contract.silverThreshold(),
    contract.goldThreshold(),
    contract.minStakeForAccess(),
    contract.bronzeFeeBps(),
    contract.silverFeeBps(),
    contract.goldFeeBps()
  ]);
  
  return {
    totalStaked,
    silverThreshold,
    goldThreshold,
    minStakeForAccess,
    bronzeFeeBps,
    silverFeeBps,
    goldFeeBps
  };
};

/**
 * Approve QCX tokens for staking
 */
export const approveQCXForStaking = async (
  qcxAddress: string,
  stakingAddress: string,
  amount: bigint
): Promise<string> => {
  const qcx = await getQCXContract(qcxAddress);
  const tx = await qcx.approve(stakingAddress, amount);
  await tx.wait();
  return tx.hash;
};

/**
 * Check QCX allowance for staking
 */
export const getQCXAllowance = async (
  qcxAddress: string,
  stakingAddress: string,
  userAddress: string
): Promise<bigint> => {
  const qcx = await getQCXContract(qcxAddress);
  return await qcx.allowance(userAddress, stakingAddress);
};

/**
 * Stake QCX tokens
 */
export const stakeQCX = async (
  stakingAddress: string,
  amount: bigint,
  lockId: number
): Promise<string> => {
  const contract = await getStakingContract(stakingAddress);
  const tx = await contract.stake(amount, lockId);
  await tx.wait();
  return tx.hash;
};

/**
 * Unstake QCX tokens
 */
export const unstakeQCX = async (
  stakingAddress: string,
  amount: bigint
): Promise<string> => {
  const contract = await getStakingContract(stakingAddress);
  const tx = await contract.unstake(amount);
  await tx.wait();
  return tx.hash;
};

/**
 * Claim pending rewards
 */
export const claimStakingRewards = async (
  stakingAddress: string
): Promise<string> => {
  const contract = await getStakingContract(stakingAddress);
  const tx = await contract.claimRewards();
  await tx.wait();
  return tx.hash;
};

/**
 * Extend lock period
 */
export const extendStakingLock = async (
  stakingAddress: string,
  lockId: number
): Promise<string> => {
  const contract = await getStakingContract(stakingAddress);
  const tx = await contract.extendLock(lockId);
  await tx.wait();
  return tx.hash;
};

/**
 * Format staked amount for display
 */
export const formatStakedAmount = (amount: bigint): string => {
  return ethers.formatEther(amount);
};

/**
 * Parse amount to staking units
 */
export const parseStakingAmount = (amount: string): bigint => {
  return ethers.parseEther(amount);
};

/**
 * Calculate APY based on rewards and staked amount
 */
export const calculateAPY = (
  weeklyRewards: bigint,
  totalStaked: bigint
): number => {
  if (totalStaked === 0n) return 0;
  
  const weeklyRate = Number(weeklyRewards) / Number(totalStaked);
  const annualRate = weeklyRate * 52;
  return annualRate * 100;
};

/**
 * Get tier progress (percentage to next tier)
 */
export const getTierProgress = (
  stakedAmount: bigint,
  stats: StakingStats
): { current: string; next: string | null; progress: number } => {
  const staked = stakedAmount;
  
  if (staked >= stats.goldThreshold) {
    return { current: "Gold", next: null, progress: 100 };
  }
  
  if (staked >= stats.silverThreshold) {
    const progress = Number((staked - stats.silverThreshold) * 100n / (stats.goldThreshold - stats.silverThreshold));
    return { current: "Silver", next: "Gold", progress };
  }
  
  const progress = Number(staked * 100n / stats.silverThreshold);
  return { current: "Bronze", next: "Silver", progress };
};
