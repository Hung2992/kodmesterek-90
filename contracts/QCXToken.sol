// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title QCXToken
 * @dev ERC20 Token for Quantum Core X ecosystem on Polygon network
 * Features: Burnable, Pausable, Permit (gasless approvals), Role-based access, On-chain subscriptions
 * 
 * DEPLOYMENT:
 * 1. Remix IDE: https://remix.ethereum.org
 * 2. Network: Polygon Mainnet (chainId: 137) or Mumbai Testnet (chainId: 80002)
 * 3. RPC: https://polygon-rpc.com
 */
contract QCXToken is ERC20, ERC20Burnable, ERC20Pausable, ERC20Permit, AccessControl {
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 1e18; // 1 billion tokens

    // Subscription tiers as enum for gas efficiency
    enum Tier { Basic, Pro, Enterprise }

    // Subscription structure
    struct Subscription {
        Tier tier;
        uint256 expiresAt;
        bool active;
    }

    // Subscription pricing in QCX (18 decimals)
    mapping(Tier => uint256) public monthlyPrices;
    mapping(Tier => uint256) public yearlyPrices;

    // User subscriptions
    mapping(address => Subscription) public subscriptions;

    // Payment receiver address
    address public paymentReceiver;

    // Events
    event SubscriptionPurchased(
        address indexed user,
        Tier tier,
        uint256 amount,
        uint256 expiresAt,
        bool isYearly
    );

    event SubscriptionUpdated(
        address indexed user,
        Tier oldTier,
        Tier newTier,
        uint256 oldExpiresAt,
        uint256 newExpiresAt
    );

    event PriceUpdated(Tier tier, uint256 monthlyPrice, uint256 yearlyPrice);
    event PaymentReceiverUpdated(address indexed oldReceiver, address indexed newReceiver);
    
    // Payment event for analytics and backend indexing
    event SubscriptionPayment(
        address indexed user,
        address indexed receiver,
        uint256 amount,
        Tier tier,
        bool isYearly
    );

    constructor(address defaultAdmin) 
        ERC20("Quantum Core X", "QCX") 
        ERC20Permit("Quantum Core X") 
    {
        require(defaultAdmin != address(0), "Invalid admin address");

        _grantRole(DEFAULT_ADMIN_ROLE, defaultAdmin);
        _grantRole(PAUSER_ROLE, defaultAdmin);
        _grantRole(MINTER_ROLE, defaultAdmin);
        _grantRole(ADMIN_ROLE, defaultAdmin);

        paymentReceiver = defaultAdmin;

        // Initial pricing (in QCX with 18 decimals)
        monthlyPrices[Tier.Basic] = 10 * 1e18;       // 10 QCX/month
        monthlyPrices[Tier.Pro] = 25 * 1e18;         // 25 QCX/month
        monthlyPrices[Tier.Enterprise] = 100 * 1e18; // 100 QCX/month

        yearlyPrices[Tier.Basic] = 100 * 1e18;       // 100 QCX/year (2 months free)
        yearlyPrices[Tier.Pro] = 250 * 1e18;         // 250 QCX/year (2 months free)
        yearlyPrices[Tier.Enterprise] = 1000 * 1e18; // 1000 QCX/year (2 months free)

        // Mint initial supply to admin
        _mint(defaultAdmin, 100_000_000 * 1e18); // 100 million initial
    }

    /**
     * @dev Purchase subscription using QCX tokens
     * @param tier Subscription tier (0=Basic, 1=Pro, 2=Enterprise)
     * @param yearly Whether to purchase yearly subscription
     * 
     * IMPORTANT: User must first approve this contract to spend their QCX tokens
     * Frontend flow: approve(QCX_CONTRACT, amount) -> purchaseSubscription(tier, yearly)
     */
    function purchaseSubscription(Tier tier, bool yearly) external whenNotPaused {
        uint256 amount = yearly ? yearlyPrices[tier] : monthlyPrices[tier];
        require(amount > 0, "Invalid tier price");
        
        // Check allowance - user must have approved this contract
        uint256 currentAllowance = allowance(msg.sender, address(this));
        require(currentAllowance >= amount, "QCX: insufficient allowance");
        
        // Check balance
        require(balanceOf(msg.sender) >= amount, "QCX: insufficient balance");

        // Store old subscription for audit event
        Subscription memory oldSub = subscriptions[msg.sender];

        // Transfer tokens from user to payment receiver using transferFrom
        // This follows ERC-20 standard allowance model
        _spendAllowance(msg.sender, address(this), amount);
        _transfer(msg.sender, paymentReceiver, amount);

        // Calculate new expiration
        uint256 duration = yearly ? 365 days : 30 days;
        uint256 newExpiresAt;
        
        // If user has active subscription of same or lower tier, extend it
        if (subscriptions[msg.sender].active && 
            subscriptions[msg.sender].expiresAt > block.timestamp &&
            subscriptions[msg.sender].tier <= tier) {
            newExpiresAt = subscriptions[msg.sender].expiresAt + duration;
        } else {
            newExpiresAt = block.timestamp + duration;
        }

        // Update subscription
        subscriptions[msg.sender] = Subscription({
            tier: tier,
            expiresAt: newExpiresAt,
            active: true
        });

        emit SubscriptionPurchased(msg.sender, tier, amount, newExpiresAt, yearly);
        emit SubscriptionPayment(msg.sender, paymentReceiver, amount, tier, yearly);
        
        // Emit audit event if subscription changed
        if (oldSub.active) {
            emit SubscriptionUpdated(
                msg.sender,
                oldSub.tier,
                tier,
                oldSub.expiresAt,
                newExpiresAt
            );
        }
    }

    /**
     * @dev Check if user has active subscription
     */
    function hasActiveSubscription(address user) external view returns (bool) {
        return subscriptions[user].active && subscriptions[user].expiresAt > block.timestamp;
    }

    /**
     * @dev Get subscription details
     */
    function getSubscription(address user) external view returns (Tier tier, uint256 expiresAt, bool active) {
        Subscription memory sub = subscriptions[user];
        bool isActive = sub.active && sub.expiresAt > block.timestamp;
        return (sub.tier, sub.expiresAt, isActive);
    }

    /**
     * @dev Get price for a tier
     */
    function getPrice(Tier tier, bool yearly) external view returns (uint256) {
        return yearly ? yearlyPrices[tier] : monthlyPrices[tier];
    }

    /**
     * @dev Update subscription prices (admin only)
     */
    function updatePrices(
        Tier tier,
        uint256 monthlyPrice,
        uint256 yearlyPrice
    ) external onlyRole(ADMIN_ROLE) {
        require(monthlyPrice > 0 && yearlyPrice > 0, "Invalid prices");
        monthlyPrices[tier] = monthlyPrice;
        yearlyPrices[tier] = yearlyPrice;
        emit PriceUpdated(tier, monthlyPrice, yearlyPrice);
    }

    /**
     * @dev Update payment receiver address (admin only)
     */
    function setPaymentReceiver(address newReceiver) external onlyRole(ADMIN_ROLE) {
        require(newReceiver != address(0), "Invalid receiver");
        address oldReceiver = paymentReceiver;
        paymentReceiver = newReceiver;
        emit PaymentReceiverUpdated(oldReceiver, newReceiver);
    }

    /**
     * @dev Mint new tokens (minter only, respects MAX_SUPPLY)
     */
    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) {
        require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds max supply");
        _mint(to, amount);
    }

    /**
     * @dev Pause all token transfers and subscriptions
     */
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause token transfers
     */
    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    // Required overrides
    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Pausable)
    {
        super._update(from, to, value);
    }
}
