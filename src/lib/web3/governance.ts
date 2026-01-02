import { ethers, BrowserProvider, Contract } from "ethers";

// QCXGovernor ABI (essential functions)
const GOVERNOR_ABI = [
  // Read functions
  "function name() view returns (string)",
  "function votingDelay() view returns (uint256)",
  "function votingPeriod() view returns (uint256)",
  "function proposalThreshold() view returns (uint256)",
  "function quorum(uint256 blockNumber) view returns (uint256)",
  "function state(uint256 proposalId) view returns (uint8)",
  "function proposalSnapshot(uint256 proposalId) view returns (uint256)",
  "function proposalDeadline(uint256 proposalId) view returns (uint256)",
  "function proposalVotes(uint256 proposalId) view returns (uint256 againstVotes, uint256 forVotes, uint256 abstainVotes)",
  "function hasVoted(uint256 proposalId, address account) view returns (bool)",
  "function getVotes(address account, uint256 blockNumber) view returns (uint256)",
  // Write functions
  "function propose(address[] targets, uint256[] values, bytes[] calldatas, string description) returns (uint256)",
  "function castVote(uint256 proposalId, uint8 support) returns (uint256)",
  "function castVoteWithReason(uint256 proposalId, uint8 support, string reason) returns (uint256)",
  "function queue(address[] targets, uint256[] values, bytes[] calldatas, bytes32 descriptionHash) returns (uint256)",
  "function execute(address[] targets, uint256[] values, bytes[] calldatas, bytes32 descriptionHash) returns (uint256)",
  // Events
  "event ProposalCreated(uint256 proposalId, address proposer, address[] targets, uint256[] values, string[] signatures, bytes[] calldatas, uint256 startBlock, uint256 endBlock, string description)",
  "event VoteCast(address indexed voter, uint256 proposalId, uint8 support, uint256 weight, string reason)"
];

// Timelock ABI
const TIMELOCK_ABI = [
  "function getMinDelay() view returns (uint256)",
  "function isOperation(bytes32 id) view returns (bool)",
  "function isOperationPending(bytes32 id) view returns (bool)",
  "function isOperationReady(bytes32 id) view returns (bool)",
  "function isOperationDone(bytes32 id) view returns (bool)"
];

// Proposal states (matching Governor contract)
export enum ProposalState {
  Pending = 0,
  Active = 1,
  Canceled = 2,
  Defeated = 3,
  Succeeded = 4,
  Queued = 5,
  Expired = 6,
  Executed = 7
}

export const ProposalStateLabels: Record<ProposalState, string> = {
  [ProposalState.Pending]: "Pending",
  [ProposalState.Active]: "Active",
  [ProposalState.Canceled]: "Canceled",
  [ProposalState.Defeated]: "Defeated",
  [ProposalState.Succeeded]: "Succeeded",
  [ProposalState.Queued]: "Queued",
  [ProposalState.Expired]: "Expired",
  [ProposalState.Executed]: "Executed"
};

// Vote types
export enum VoteType {
  Against = 0,
  For = 1,
  Abstain = 2
}

export interface ProposalInfo {
  id: string;
  state: ProposalState;
  stateLabel: string;
  snapshot: bigint;
  deadline: bigint;
  forVotes: bigint;
  againstVotes: bigint;
  abstainVotes: bigint;
  hasVoted: boolean;
}

export interface GovernanceParams {
  name: string;
  votingDelay: bigint;
  votingPeriod: bigint;
  proposalThreshold: bigint;
}

export const getGovernorContract = async (governorAddress: string) => {
  if (!window.ethereum) throw new Error("MetaMask not found");
  
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new Contract(governorAddress, GOVERNOR_ABI, signer);
};

export const getTimelockContract = async (timelockAddress: string) => {
  if (!window.ethereum) throw new Error("MetaMask not found");
  
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new Contract(timelockAddress, TIMELOCK_ABI, signer);
};

/**
 * Get governance parameters
 */
export const getGovernanceParams = async (governorAddress: string): Promise<GovernanceParams> => {
  const contract = await getGovernorContract(governorAddress);
  
  const [name, votingDelay, votingPeriod, proposalThreshold] = await Promise.all([
    contract.name(),
    contract.votingDelay(),
    contract.votingPeriod(),
    contract.proposalThreshold()
  ]);
  
  return { name, votingDelay, votingPeriod, proposalThreshold };
};

/**
 * Get proposal information
 */
export const getProposalInfo = async (
  governorAddress: string,
  proposalId: string,
  voterAddress?: string
): Promise<ProposalInfo> => {
  const contract = await getGovernorContract(governorAddress);
  
  const [state, snapshot, deadline, votes] = await Promise.all([
    contract.state(proposalId),
    contract.proposalSnapshot(proposalId),
    contract.proposalDeadline(proposalId),
    contract.proposalVotes(proposalId)
  ]);
  
  let hasVoted = false;
  if (voterAddress) {
    hasVoted = await contract.hasVoted(proposalId, voterAddress);
  }
  
  return {
    id: proposalId,
    state: state as ProposalState,
    stateLabel: ProposalStateLabels[state as ProposalState],
    snapshot,
    deadline,
    againstVotes: votes[0],
    forVotes: votes[1],
    abstainVotes: votes[2],
    hasVoted
  };
};

/**
 * Get user's voting power at a specific block
 */
export const getVotingPower = async (
  governorAddress: string,
  userAddress: string,
  blockNumber: bigint
): Promise<bigint> => {
  const contract = await getGovernorContract(governorAddress);
  return await contract.getVotes(userAddress, blockNumber);
};

/**
 * Create a proposal
 */
export const createProposal = async (
  governorAddress: string,
  targets: string[],
  values: bigint[],
  calldatas: string[],
  description: string
): Promise<{ proposalId: string; txHash: string }> => {
  const contract = await getGovernorContract(governorAddress);
  
  const tx = await contract.propose(targets, values, calldatas, description);
  const receipt = await tx.wait();
  
  // Extract proposalId from event
  const event = receipt.logs.find((log: any) => {
    try {
      return contract.interface.parseLog(log)?.name === "ProposalCreated";
    } catch {
      return false;
    }
  });
  
  let proposalId = "";
  if (event) {
    const parsed = contract.interface.parseLog(event);
    proposalId = parsed?.args.proposalId?.toString() || "";
  }
  
  return { proposalId, txHash: tx.hash };
};

/**
 * Cast a vote
 */
export const castVote = async (
  governorAddress: string,
  proposalId: string,
  support: VoteType,
  reason?: string
): Promise<string> => {
  const contract = await getGovernorContract(governorAddress);
  
  const tx = reason
    ? await contract.castVoteWithReason(proposalId, support, reason)
    : await contract.castVote(proposalId, support);
  
  await tx.wait();
  return tx.hash;
};

/**
 * Queue a succeeded proposal
 */
export const queueProposal = async (
  governorAddress: string,
  targets: string[],
  values: bigint[],
  calldatas: string[],
  descriptionHash: string
): Promise<string> => {
  const contract = await getGovernorContract(governorAddress);
  const tx = await contract.queue(targets, values, calldatas, descriptionHash);
  await tx.wait();
  return tx.hash;
};

/**
 * Execute a queued proposal
 */
export const executeProposal = async (
  governorAddress: string,
  targets: string[],
  values: bigint[],
  calldatas: string[],
  descriptionHash: string
): Promise<string> => {
  const contract = await getGovernorContract(governorAddress);
  const tx = await contract.execute(targets, values, calldatas, descriptionHash);
  await tx.wait();
  return tx.hash;
};

/**
 * Create proposal calldata for marketplace fee change
 */
export const encodeMarketplaceFeeChange = (newFeeBps: number): string => {
  const iface = new ethers.Interface(["function setPlatformFee(uint256 _bps)"]);
  return iface.encodeFunctionData("setPlatformFee", [newFeeBps]);
};

/**
 * Create proposal calldata for staking threshold change
 */
export const encodeStakingThresholdChange = (silver: bigint, gold: bigint): string => {
  const iface = new ethers.Interface(["function setTierThresholds(uint256 silver, uint256 gold)"]);
  return iface.encodeFunctionData("setTierThresholds", [silver, gold]);
};

/**
 * Hash proposal description (for queue/execute)
 */
export const hashProposalDescription = (description: string): string => {
  return ethers.keccak256(ethers.toUtf8Bytes(description));
};

/**
 * Format voting power for display
 */
export const formatVotingPower = (power: bigint): string => {
  return ethers.formatEther(power);
};

/**
 * Format vote count for display
 */
export const formatVoteCount = (votes: bigint): string => {
  const formatted = ethers.formatEther(votes);
  return Number(formatted).toLocaleString(undefined, { maximumFractionDigits: 0 });
};

/**
 * Calculate vote percentage
 */
export const calculateVotePercentage = (
  forVotes: bigint,
  againstVotes: bigint,
  abstainVotes: bigint
): { for: number; against: number; abstain: number } => {
  const total = forVotes + againstVotes + abstainVotes;
  if (total === 0n) return { for: 0, against: 0, abstain: 0 };
  
  return {
    for: Number(forVotes * 100n / total),
    against: Number(againstVotes * 100n / total),
    abstain: Number(abstainVotes * 100n / total)
  };
};
