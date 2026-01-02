// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";

/**
 * @title QCXReputation
 * @dev On-chain reputation system for marketplace users
 * @notice Soulbound reputation that affects marketplace privileges
 * 
 * SCORING:
 * - Successful trade: +10
 * - Dispute-free sale: +5
 * - Cancel spam: -10
 * - DAO slash: -X (variable)
 */
contract QCXReputation is 
    Initializable,
    OwnableUpgradeable,
    UUPSUpgradeable 
{
    // ============= Structs =============
    
    struct UserReputation {
        uint256 score;              // Current reputation score
        uint256 totalTrades;        // Total successful trades
        uint256 totalVolume;        // Total trading volume
        uint256 cancelCount;        // Number of cancelled listings
        uint256 disputeCount;       // Number of disputes
        uint256 lastUpdateTime;     // Last score update
        bool slashed;               // Whether user has been slashed by DAO
    }

    struct ReputationChange {
        address user;
        int256 change;
        string reason;
        uint256 timestamp;
    }

    // ============= Constants =============
    
    uint256 public constant BASE_SCORE = 100;
    uint256 public constant MAX_SCORE = 10000;
    
    // Scoring values
    int256 public constant SUCCESSFUL_TRADE = 10;
    int256 public constant DISPUTE_FREE_SALE = 5;
    int256 public constant CANCEL_PENALTY = -10;
    int256 public constant DISPUTE_PENALTY = -25;

    // ============= State Variables =============
    
    mapping(address => UserReputation) public reputations;
    mapping(address => bool) public authorizedScorers;
    
    // Minimum reputation for actions
    uint256 public minRepForListing;
    uint256 public minRepForTrading;
    
    // History tracking
    mapping(address => ReputationChange[]) public reputationHistory;

    // ============= Events =============
    
    event ReputationUpdated(
        address indexed user,
        int256 change,
        uint256 newScore,
        string reason
    );
    
    event UserSlashed(
        address indexed user,
        uint256 slashAmount,
        string reason
    );
    
    event ReputationReset(address indexed user);

    // ============= Errors =============
    
    error NotAuthorized();
    error InsufficientReputation();

    // ============= Modifiers =============
    
    modifier onlyAuthorized() {
        if (!authorizedScorers[msg.sender] && msg.sender != owner()) {
            revert NotAuthorized();
        }
        _;
    }

    // ============= Initializer =============
    
    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize() public initializer {
        __Ownable_init();
        __UUPSUpgradeable_init();

        minRepForListing = 50;
        minRepForTrading = 25;
    }

    // ============= Scoring Functions =============

    /**
     * @dev Record a successful trade
     */
    function recordSuccessfulTrade(
        address buyer,
        address seller,
        uint256 volume
    ) external onlyAuthorized {
        _updateScore(buyer, SUCCESSFUL_TRADE, "Successful purchase");
        _updateScore(seller, SUCCESSFUL_TRADE + DISPUTE_FREE_SALE, "Dispute-free sale");
        
        reputations[buyer].totalTrades++;
        reputations[seller].totalTrades++;
        reputations[seller].totalVolume += volume;
    }

    /**
     * @dev Record a cancelled listing
     */
    function recordCancellation(address user) external onlyAuthorized {
        reputations[user].cancelCount++;
        
        // Penalty increases with more cancellations
        int256 penalty = CANCEL_PENALTY * int256(1 + reputations[user].cancelCount / 10);
        _updateScore(user, penalty, "Listing cancelled");
    }

    /**
     * @dev Record a dispute
     */
    function recordDispute(address user) external onlyAuthorized {
        reputations[user].disputeCount++;
        _updateScore(user, DISPUTE_PENALTY, "Dispute recorded");
    }

    /**
     * @dev DAO slash user reputation
     * @notice Can only be called by DAO governance
     */
    function slash(
        address user,
        uint256 amount,
        string calldata reason
    ) external onlyOwner {
        UserReputation storage rep = reputations[user];
        
        if (rep.score >= amount) {
            rep.score -= amount;
        } else {
            rep.score = 0;
        }
        
        rep.slashed = true;
        rep.lastUpdateTime = block.timestamp;
        
        emit UserSlashed(user, amount, reason);
        emit ReputationUpdated(user, -int256(amount), rep.score, reason);
    }

    /**
     * @dev Manually adjust reputation (DAO/admin)
     */
    function adjustReputation(
        address user,
        int256 change,
        string calldata reason
    ) external onlyOwner {
        _updateScore(user, change, reason);
    }

    // ============= View Functions =============

    /**
     * @dev Check if user can list items
     */
    function canList(address user) external view returns (bool) {
        return reputations[user].score >= minRepForListing;
    }

    /**
     * @dev Check if user can trade
     */
    function canTrade(address user) external view returns (bool) {
        return reputations[user].score >= minRepForTrading;
    }

    /**
     * @dev Get user's reputation score
     */
    function getScore(address user) external view returns (uint256) {
        UserReputation memory rep = reputations[user];
        return rep.score == 0 && rep.totalTrades == 0 ? BASE_SCORE : rep.score;
    }

    /**
     * @dev Get full user reputation data
     */
    function getUserReputation(address user) external view returns (
        uint256 score,
        uint256 totalTrades,
        uint256 totalVolume,
        uint256 cancelCount,
        uint256 disputeCount,
        bool slashed,
        string memory tier
    ) {
        UserReputation memory rep = reputations[user];
        
        score = rep.score == 0 && rep.totalTrades == 0 ? BASE_SCORE : rep.score;
        totalTrades = rep.totalTrades;
        totalVolume = rep.totalVolume;
        cancelCount = rep.cancelCount;
        disputeCount = rep.disputeCount;
        slashed = rep.slashed;
        tier = _getTier(score);
    }

    /**
     * @dev Get reputation history for user
     */
    function getReputationHistory(
        address user,
        uint256 offset,
        uint256 limit
    ) external view returns (ReputationChange[] memory) {
        ReputationChange[] storage history = reputationHistory[user];
        
        uint256 length = history.length;
        if (offset >= length) {
            return new ReputationChange[](0);
        }
        
        uint256 end = offset + limit;
        if (end > length) end = length;
        
        ReputationChange[] memory result = new ReputationChange[](end - offset);
        for (uint256 i = offset; i < end; i++) {
            result[i - offset] = history[i];
        }
        
        return result;
    }

    // ============= Admin Functions =============

    function setAuthorizedScorer(address addr, bool enabled) external onlyOwner {
        authorizedScorers[addr] = enabled;
    }

    function setMinReputations(uint256 listing, uint256 trading) external onlyOwner {
        minRepForListing = listing;
        minRepForTrading = trading;
    }

    /**
     * @dev Reset user reputation (DAO only, for appeals)
     */
    function resetReputation(address user) external onlyOwner {
        delete reputations[user];
        reputations[user].score = BASE_SCORE;
        emit ReputationReset(user);
    }

    // ============= Internal Functions =============

    function _updateScore(
        address user,
        int256 change,
        string memory reason
    ) internal {
        UserReputation storage rep = reputations[user];
        
        // Initialize if new user
        if (rep.score == 0 && rep.totalTrades == 0) {
            rep.score = BASE_SCORE;
        }
        
        // Apply change
        if (change > 0) {
            rep.score += uint256(change);
            if (rep.score > MAX_SCORE) rep.score = MAX_SCORE;
        } else {
            uint256 decrease = uint256(-change);
            if (rep.score > decrease) {
                rep.score -= decrease;
            } else {
                rep.score = 0;
            }
        }
        
        rep.lastUpdateTime = block.timestamp;
        
        // Record history
        reputationHistory[user].push(ReputationChange({
            user: user,
            change: change,
            reason: reason,
            timestamp: block.timestamp
        }));
        
        emit ReputationUpdated(user, change, rep.score, reason);
    }

    function _getTier(uint256 score) internal pure returns (string memory) {
        if (score >= 1000) return "Diamond";
        if (score >= 500) return "Platinum";
        if (score >= 250) return "Gold";
        if (score >= 100) return "Silver";
        return "Bronze";
    }

    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}
}
