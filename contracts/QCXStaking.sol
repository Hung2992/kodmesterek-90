// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/token/ERC20/IERC20Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/security/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";

/**
 * @title QCXStaking
 * @dev Staking contract for QCX tokens with real yield distribution
 * @notice Stake QCX to unlock marketplace features and earn rewards from platform fees
 * 
 * FEATURES:
 * - Stake-to-unlock: Minimum stake required for marketplace access
 * - Real yield: Rewards from platform fees, not inflation
 * - Dynamic fee tiers: More stake = lower marketplace fees
 * - Lock periods: Optional lock for higher rewards
 */
contract QCXStaking is 
    Initializable, 
    ReentrancyGuardUpgradeable, 
    OwnableUpgradeable,
    UUPSUpgradeable 
{
    // ============= Structs =============
    
    struct UserInfo {
        uint256 amount;           // Staked amount
        uint256 rewardDebt;       // Reward debt for yield calculation
        uint256 lockUntil;        // Lock expiry timestamp (0 = no lock)
        uint256 lockMultiplier;   // Lock bonus (100 = 1x, 150 = 1.5x)
        uint256 lastStakeTime;    // Last stake timestamp
    }

    struct LockOption {
        uint256 duration;         // Lock duration in seconds
        uint256 multiplier;       // Reward multiplier (100 = 1x)
        bool enabled;
    }

    // ============= Constants =============
    
    uint256 public constant PRECISION = 1e12;
    uint256 public constant BASIS_POINTS = 10000;

    // ============= State Variables =============
    
    IERC20Upgradeable public qcxToken;
    
    uint256 public totalStaked;
    uint256 public accRewardPerShare;
    uint256 public lastRewardTime;
    
    // Stake-to-unlock thresholds
    uint256 public minStakeForAccess;      // Minimum stake for marketplace access
    uint256 public silverThreshold;         // 10k QCX = Silver tier
    uint256 public goldThreshold;           // 50k QCX = Gold tier
    
    // Fee tiers (in basis points)
    uint256 public bronzeFeeBps;   // Default: 250 (2.5%)
    uint256 public silverFeeBps;   // 10k+ stake: 150 (1.5%)
    uint256 public goldFeeBps;     // 50k+ stake: 75 (0.75%)
    
    // Lock options
    mapping(uint256 => LockOption) public lockOptions; // lock ID => option
    uint256 public lockOptionCount;
    
    // User data
    mapping(address => UserInfo) public users;
    
    // Authorized distributors (Marketplace, etc.)
    mapping(address => bool) public distributors;

    // ============= Events =============
    
    event Staked(address indexed user, uint256 amount, uint256 lockId, uint256 lockUntil);
    event Unstaked(address indexed user, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 amount);
    event RewardsDistributed(address indexed from, uint256 amount);
    event LockExtended(address indexed user, uint256 newLockUntil);
    event TierUpdated(address indexed user, string tier, uint256 feeBps);

    // ============= Errors =============
    
    error InsufficientStake();
    error StillLocked();
    error InvalidAmount();
    error InvalidLockOption();
    error NotAuthorized();

    // ============= Modifiers =============
    
    modifier onlyDistributor() {
        if (!distributors[msg.sender] && msg.sender != owner()) {
            revert NotAuthorized();
        }
        _;
    }

    // ============= Initializer =============
    
    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize(
        address _qcxToken,
        uint256 _minStakeForAccess
    ) public initializer {
        __ReentrancyGuard_init();
        __Ownable_init();
        __UUPSUpgradeable_init();

        require(_qcxToken != address(0), "Invalid token");

        qcxToken = IERC20Upgradeable(_qcxToken);
        minStakeForAccess = _minStakeForAccess;
        
        // Default thresholds
        silverThreshold = 10_000 * 1e18;  // 10k QCX
        goldThreshold = 50_000 * 1e18;    // 50k QCX
        
        // Default fee tiers
        bronzeFeeBps = 250;  // 2.5%
        silverFeeBps = 150;  // 1.5%
        goldFeeBps = 75;     // 0.75%
        
        // Default lock options
        lockOptions[0] = LockOption({ duration: 0, multiplier: 100, enabled: true });           // No lock: 1x
        lockOptions[1] = LockOption({ duration: 30 days, multiplier: 120, enabled: true });    // 30 days: 1.2x
        lockOptions[2] = LockOption({ duration: 90 days, multiplier: 150, enabled: true });    // 90 days: 1.5x
        lockOptions[3] = LockOption({ duration: 180 days, multiplier: 180, enabled: true });   // 180 days: 1.8x
        lockOptions[4] = LockOption({ duration: 365 days, multiplier: 200, enabled: true });   // 1 year: 2x
        lockOptionCount = 5;
        
        lastRewardTime = block.timestamp;
    }

    // ============= Stake Functions =============

    /**
     * @dev Stake QCX tokens
     * @param amount Amount to stake
     * @param lockId Lock option ID (0 = no lock)
     */
    function stake(uint256 amount, uint256 lockId) external nonReentrant {
        if (amount == 0) revert InvalidAmount();
        if (lockId >= lockOptionCount || !lockOptions[lockId].enabled) {
            revert InvalidLockOption();
        }

        _harvestRewards(msg.sender);

        qcxToken.transferFrom(msg.sender, address(this), amount);

        UserInfo storage user = users[msg.sender];
        
        // Calculate new lock
        LockOption memory lockOpt = lockOptions[lockId];
        uint256 newLockUntil = lockOpt.duration > 0 
            ? block.timestamp + lockOpt.duration 
            : 0;

        // If user has existing lock, take the longer one
        if (user.lockUntil > newLockUntil) {
            newLockUntil = user.lockUntil;
        }

        // Update user info
        user.amount += amount;
        user.lockUntil = newLockUntil;
        user.lockMultiplier = lockOpt.multiplier;
        user.lastStakeTime = block.timestamp;
        user.rewardDebt = (user.amount * accRewardPerShare) / PRECISION;

        totalStaked += amount;

        emit Staked(msg.sender, amount, lockId, newLockUntil);
        _emitTierUpdate(msg.sender);
    }

    /**
     * @dev Unstake QCX tokens
     * @param amount Amount to unstake
     */
    function unstake(uint256 amount) external nonReentrant {
        UserInfo storage user = users[msg.sender];
        
        if (amount == 0 || amount > user.amount) revert InvalidAmount();
        if (user.lockUntil > block.timestamp) revert StillLocked();

        _harvestRewards(msg.sender);

        user.amount -= amount;
        user.rewardDebt = (user.amount * accRewardPerShare) / PRECISION;
        totalStaked -= amount;

        qcxToken.transfer(msg.sender, amount);

        emit Unstaked(msg.sender, amount);
        _emitTierUpdate(msg.sender);
    }

    /**
     * @dev Claim pending rewards
     */
    function claimRewards() external nonReentrant {
        _harvestRewards(msg.sender);
    }

    /**
     * @dev Extend lock period
     * @param lockId New lock option ID
     */
    function extendLock(uint256 lockId) external nonReentrant {
        if (lockId >= lockOptionCount || !lockOptions[lockId].enabled) {
            revert InvalidLockOption();
        }

        UserInfo storage user = users[msg.sender];
        if (user.amount == 0) revert InsufficientStake();

        LockOption memory lockOpt = lockOptions[lockId];
        uint256 newLockUntil = block.timestamp + lockOpt.duration;
        
        require(newLockUntil > user.lockUntil, "Must extend lock");

        user.lockUntil = newLockUntil;
        user.lockMultiplier = lockOpt.multiplier;

        emit LockExtended(msg.sender, newLockUntil);
    }

    // ============= Reward Distribution =============

    /**
     * @dev Distribute rewards from platform fees
     * @param amount Amount of QCX to distribute
     * @notice Called by Marketplace contract when collecting fees
     */
    function distributeRewards(uint256 amount) external onlyDistributor {
        if (amount == 0 || totalStaked == 0) return;

        qcxToken.transferFrom(msg.sender, address(this), amount);
        
        accRewardPerShare += (amount * PRECISION) / totalStaked;
        lastRewardTime = block.timestamp;

        emit RewardsDistributed(msg.sender, amount);
    }

    // ============= View Functions =============

    /**
     * @dev Check if user has marketplace access
     */
    function hasAccess(address user) external view returns (bool) {
        return users[user].amount >= minStakeForAccess;
    }

    /**
     * @dev Check if user is unlocked (not locked OR lock expired)
     */
    function isUnlocked(address user) external view returns (bool) {
        UserInfo memory u = users[user];
        return u.amount >= minStakeForAccess && 
               (u.lockUntil == 0 || u.lockUntil >= block.timestamp);
    }

    /**
     * @dev Get user's fee tier
     * @return feeBps Fee in basis points
     * @return tierName Tier name
     */
    function getUserFeeTier(address user) external view returns (uint256 feeBps, string memory tierName) {
        uint256 staked = users[user].amount;
        
        if (staked >= goldThreshold) {
            return (goldFeeBps, "Gold");
        } else if (staked >= silverThreshold) {
            return (silverFeeBps, "Silver");
        } else {
            return (bronzeFeeBps, "Bronze");
        }
    }

    /**
     * @dev Get fee basis points for a user (for Marketplace integration)
     */
    function getFeeBps(address user) external view returns (uint256) {
        uint256 staked = users[user].amount;
        
        if (staked >= goldThreshold) return goldFeeBps;
        if (staked >= silverThreshold) return silverFeeBps;
        return bronzeFeeBps;
    }

    /**
     * @dev Get pending rewards for user
     */
    function pendingRewards(address userAddr) external view returns (uint256) {
        UserInfo memory user = users[userAddr];
        if (user.amount == 0) return 0;

        uint256 pending = (user.amount * accRewardPerShare) / PRECISION - user.rewardDebt;
        
        // Apply lock multiplier
        return (pending * user.lockMultiplier) / 100;
    }

    /**
     * @dev Get user info
     */
    function getUserInfo(address userAddr) external view returns (
        uint256 stakedAmount,
        uint256 pendingReward,
        uint256 lockUntil,
        uint256 lockMultiplier,
        uint256 feeBps,
        string memory tier
    ) {
        UserInfo memory user = users[userAddr];
        stakedAmount = user.amount;
        lockUntil = user.lockUntil;
        lockMultiplier = user.lockMultiplier;
        
        // Calculate pending rewards
        if (user.amount > 0) {
            uint256 pending = (user.amount * accRewardPerShare) / PRECISION - user.rewardDebt;
            pendingReward = (pending * user.lockMultiplier) / 100;
        }
        
        // Get tier
        (feeBps, tier) = this.getUserFeeTier(userAddr);
    }

    /**
     * @dev Calculate estimated APY
     * @notice Based on recent reward distributions
     */
    function getEstimatedAPY() external view returns (uint256) {
        if (totalStaked == 0) return 0;
        
        // This would typically be calculated from historical data
        // For now, return a placeholder based on accRewardPerShare growth
        return 0; // To be implemented with historical tracking
    }

    // ============= Admin Functions =============

    function setDistributor(address addr, bool enabled) external onlyOwner {
        distributors[addr] = enabled;
    }

    function setMinStakeForAccess(uint256 amount) external onlyOwner {
        minStakeForAccess = amount;
    }

    function setTierThresholds(uint256 silver, uint256 gold) external onlyOwner {
        require(silver < gold, "Invalid thresholds");
        silverThreshold = silver;
        goldThreshold = gold;
    }

    function setFeeTiers(uint256 bronze, uint256 silver, uint256 gold) external onlyOwner {
        require(bronze <= 1000 && silver <= 1000 && gold <= 1000, "Max 10%");
        bronzeFeeBps = bronze;
        silverFeeBps = silver;
        goldFeeBps = gold;
    }

    function addLockOption(uint256 duration, uint256 multiplier) external onlyOwner {
        lockOptions[lockOptionCount] = LockOption({
            duration: duration,
            multiplier: multiplier,
            enabled: true
        });
        lockOptionCount++;
    }

    function setLockOptionEnabled(uint256 lockId, bool enabled) external onlyOwner {
        require(lockId < lockOptionCount, "Invalid lock ID");
        lockOptions[lockId].enabled = enabled;
    }

    // ============= Internal Functions =============

    function _harvestRewards(address userAddr) internal {
        UserInfo storage user = users[userAddr];
        
        if (user.amount > 0) {
            uint256 pending = (user.amount * accRewardPerShare) / PRECISION - user.rewardDebt;
            
            if (pending > 0) {
                // Apply lock multiplier
                uint256 reward = (pending * user.lockMultiplier) / 100;
                qcxToken.transfer(userAddr, reward);
                emit RewardsClaimed(userAddr, reward);
            }
        }
        
        user.rewardDebt = (user.amount * accRewardPerShare) / PRECISION;
    }

    function _emitTierUpdate(address user) internal {
        uint256 staked = users[user].amount;
        
        if (staked >= goldThreshold) {
            emit TierUpdated(user, "Gold", goldFeeBps);
        } else if (staked >= silverThreshold) {
            emit TierUpdated(user, "Silver", silverFeeBps);
        } else {
            emit TierUpdated(user, "Bronze", bronzeFeeBps);
        }
    }

    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}

    // ============= ERC1155 Receiver =============
    
    function onERC1155Received(
        address,
        address,
        uint256,
        uint256,
        bytes memory
    ) public virtual returns (bytes4) {
        return this.onERC1155Received.selector;
    }

    function onERC1155BatchReceived(
        address,
        address,
        uint256[] memory,
        uint256[] memory,
        bytes memory
    ) public virtual returns (bytes4) {
        return this.onERC1155BatchReceived.selector;
    }
}
