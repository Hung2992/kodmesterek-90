// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";

/**
 * @title QuantumCreditX (QCX) Token
 * @dev ERC20 token a Polygon hálózaton előfizetési fizetésekhez
 * 
 * Jellemzők:
 * - Égethető (Burnable): Token tulajdonosok égethetik tokeneiket
 * - Szüneteltethető (Pausable): Admin szüneteltetheti a transzfereket
 * - Szerepkör alapú hozzáférés: Minter és Admin szerepkörök
 * - Permit: Gasless approval EIP-2612 szabvány szerint
 * 
 * Telepítés Polygon Mainnet-re:
 * 1. Remix IDE: https://remix.ethereum.org
 * 2. Hálózat: Polygon Mainnet (chainId: 137)
 * 3. RPC: https://polygon-rpc.com
 */
contract QCXToken is ERC20, ERC20Burnable, ERC20Pausable, AccessControl, ERC20Permit {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    // Maximum supply: 1 milliárd QCX
    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10**18;

    // Előfizetési szintek árai QCX-ben (decimálisok nélkül)
    uint256 public basicMonthlyPrice = 10;
    uint256 public basicYearlyPrice = 100;
    uint256 public proMonthlyPrice = 25;
    uint256 public proYearlyPrice = 250;
    uint256 public enterpriseMonthlyPrice = 100;
    uint256 public enterpriseYearlyPrice = 1000;

    // Előfizetési események
    event SubscriptionPurchased(
        address indexed user,
        string tier,
        string period,
        uint256 amount,
        uint256 expiresAt
    );

    event PriceUpdated(string tier, string period, uint256 newPrice);

    // Felhasználói előfizetések
    struct Subscription {
        string tier;
        uint256 expiresAt;
        bool active;
    }

    mapping(address => Subscription) public subscriptions;

    // Fizetési címtár
    address public paymentReceiver;

    constructor(address defaultAdmin, address _paymentReceiver) 
        ERC20("QuantumCreditX", "QCX") 
        ERC20Permit("QuantumCreditX") 
    {
        require(_paymentReceiver != address(0), "Invalid payment receiver");
        
        paymentReceiver = _paymentReceiver;

        _grantRole(DEFAULT_ADMIN_ROLE, defaultAdmin);
        _grantRole(MINTER_ROLE, defaultAdmin);
        _grantRole(PAUSER_ROLE, defaultAdmin);

        // Kezdeti kibocsátás: 100 millió QCX az admin számára
        _mint(defaultAdmin, 100_000_000 * 10**18);
    }

    /**
     * @dev Előfizetés vásárlása QCX tokenekkel
     * @param tier Előfizetési szint: "basic", "pro", "enterprise"
     * @param yearly Ha true, éves előfizetés, egyébként havi
     */
    function purchaseSubscription(string memory tier, bool yearly) external {
        uint256 price = getSubscriptionPrice(tier, yearly);
        require(price > 0, "Invalid subscription tier");

        uint256 amount = price * 10**18;
        require(balanceOf(msg.sender) >= amount, "Insufficient QCX balance");

        // Token átutalás a payment receiver-nek
        _transfer(msg.sender, paymentReceiver, amount);

        // Előfizetés időtartam kiszámítása
        uint256 duration = yearly ? 365 days : 30 days;
        uint256 expiresAt = block.timestamp + duration;

        // Ha már van aktív előfizetés, hosszabbítjuk
        if (subscriptions[msg.sender].active && subscriptions[msg.sender].expiresAt > block.timestamp) {
            expiresAt = subscriptions[msg.sender].expiresAt + duration;
        }

        subscriptions[msg.sender] = Subscription({
            tier: tier,
            expiresAt: expiresAt,
            active: true
        });

        emit SubscriptionPurchased(
            msg.sender,
            tier,
            yearly ? "yearly" : "monthly",
            amount,
            expiresAt
        );
    }

    /**
     * @dev Előfizetési ár lekérdezése
     */
    function getSubscriptionPrice(string memory tier, bool yearly) public view returns (uint256) {
        bytes32 tierHash = keccak256(abi.encodePacked(tier));
        
        if (tierHash == keccak256("basic")) {
            return yearly ? basicYearlyPrice : basicMonthlyPrice;
        } else if (tierHash == keccak256("pro")) {
            return yearly ? proYearlyPrice : proMonthlyPrice;
        } else if (tierHash == keccak256("enterprise")) {
            return yearly ? enterpriseYearlyPrice : enterpriseMonthlyPrice;
        }
        return 0;
    }

    /**
     * @dev Ellenőrzi, hogy a felhasználónak van-e aktív előfizetése
     */
    function hasActiveSubscription(address user) external view returns (bool) {
        return subscriptions[user].active && subscriptions[user].expiresAt > block.timestamp;
    }

    /**
     * @dev Felhasználó előfizetésének lekérdezése
     */
    function getSubscription(address user) external view returns (
        string memory tier,
        uint256 expiresAt,
        bool active
    ) {
        Subscription memory sub = subscriptions[user];
        bool isActive = sub.active && sub.expiresAt > block.timestamp;
        return (sub.tier, sub.expiresAt, isActive);
    }

    /**
     * @dev Előfizetési árak frissítése (csak admin)
     */
    function updatePrices(
        uint256 _basicMonthly,
        uint256 _basicYearly,
        uint256 _proMonthly,
        uint256 _proYearly,
        uint256 _enterpriseMonthly,
        uint256 _enterpriseYearly
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        basicMonthlyPrice = _basicMonthly;
        basicYearlyPrice = _basicYearly;
        proMonthlyPrice = _proMonthly;
        proYearlyPrice = _proYearly;
        enterpriseMonthlyPrice = _enterpriseMonthly;
        enterpriseYearlyPrice = _enterpriseYearly;
    }

    /**
     * @dev Payment receiver cím frissítése
     */
    function setPaymentReceiver(address _newReceiver) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(_newReceiver != address(0), "Invalid address");
        paymentReceiver = _newReceiver;
    }

    /**
     * @dev Új tokenek kibocsátása (csak minter)
     */
    function mint(address to, uint256 amount) public onlyRole(MINTER_ROLE) {
        require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds max supply");
        _mint(to, amount);
    }

    /**
     * @dev Transzferek szüneteltetése (csak pauser)
     */
    function pause() public onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /**
     * @dev Transzferek újraindítása (csak pauser)
     */
    function unpause() public onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    // Override szükséges a Pausable és ERC20 kompatibilitáshoz
    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Pausable)
    {
        super._update(from, to, value);
    }
}
