// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/token/ERC721/IERC721Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/token/ERC1155/IERC1155Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/interfaces/IERC2981Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/token/ERC20/IERC20Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/security/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";

/**
 * @title Marketplace
 * @dev NFT Marketplace with token-gated access, P2P trading, and platform fees
 * @notice Non-custodial marketplace for ERC-721 and ERC-1155 tokens
 */
contract Marketplace is 
    Initializable, 
    ReentrancyGuardUpgradeable, 
    OwnableUpgradeable,
    UUPSUpgradeable 
{
    // ============= Structs =============
    
    struct Listing {
        address seller;
        address nft;
        uint256 tokenId;
        uint256 amount;      // 1 for ERC721, n for ERC1155
        uint256 price;       // in wei (MATIC) or paymentToken units
        address paymentToken; // address(0) = MATIC, else ERC20
        bool is1155;
        bool active;
        uint256 createdAt;
    }

    struct Trade {
        address maker;
        address offerNft;
        uint256 offerTokenId;
        uint256 offerAmount;     // for ERC1155
        bool offerIs1155;
        address wantNft;          // address(0) if wants tokens
        uint256 wantTokenId;
        uint256 wantAmount;       // amount for ERC1155 or token amount
        bool wantIs1155;
        address wantToken;        // ERC20 if wants tokens instead of NFT
        bool active;
        uint256 createdAt;
        uint256 expiresAt;
    }

    // ============= State Variables =============
    
    IERC20Upgradeable public qcxToken;
    uint256 public minQCXBalance;
    
    uint256 public platformFeeBps;    // basis points (250 = 2.5%)
    address public feeRecipient;
    
    uint256 public listingCount;
    uint256 public tradeCount;
    
    mapping(uint256 => Listing) public listings;
    mapping(uint256 => Trade) public trades;
    
    // User stats
    mapping(address => uint256) public userListingCount;
    mapping(address => uint256) public userSaleCount;
    mapping(address => uint256) public userTotalVolume;

    // ============= Events =============
    
    event Listed(
        uint256 indexed id, 
        address indexed seller, 
        address indexed nft, 
        uint256 tokenId,
        uint256 price,
        address paymentToken
    );
    
    event Purchased(
        uint256 indexed id, 
        address indexed buyer,
        address indexed seller,
        uint256 price,
        uint256 platformFee,
        uint256 royalty
    );
    
    event ListingCancelled(uint256 indexed id, address indexed seller);
    
    event TradeCreated(
        uint256 indexed id,
        address indexed maker,
        address offerNft,
        uint256 offerTokenId
    );
    
    event TradeAccepted(
        uint256 indexed id,
        address indexed maker,
        address indexed taker
    );
    
    event TradeCancelled(uint256 indexed id, address indexed maker);
    
    event PlatformFeeUpdated(uint256 oldFee, uint256 newFee);
    event MinQCXUpdated(uint256 oldMin, uint256 newMin);

    // ============= Modifiers =============
    
    modifier onlyQCXHolder() {
        require(
            address(qcxToken) == address(0) || 
            qcxToken.balanceOf(msg.sender) >= minQCXBalance,
            "QCX required"
        );
        _;
    }

    // ============= Initializer =============
    
    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize(
        address _feeRecipient,
        address _qcxToken,
        uint256 _minQCXBalance,
        uint256 _platformFeeBps
    ) public initializer {
        __ReentrancyGuard_init();
        __Ownable_init();
        __UUPSUpgradeable_init();

        require(_feeRecipient != address(0), "Invalid fee recipient");
        require(_platformFeeBps <= 1000, "Max 10% fee");

        feeRecipient = _feeRecipient;
        qcxToken = IERC20Upgradeable(_qcxToken);
        minQCXBalance = _minQCXBalance;
        platformFeeBps = _platformFeeBps;
    }

    // ============= Admin Functions =============

    function setPlatformFee(uint256 _bps) external onlyOwner {
        require(_bps <= 1000, "Max 10%");
        emit PlatformFeeUpdated(platformFeeBps, _bps);
        platformFeeBps = _bps;
    }

    function setFeeRecipient(address _recipient) external onlyOwner {
        require(_recipient != address(0), "Invalid address");
        feeRecipient = _recipient;
    }

    function setMinQCXBalance(uint256 _minBalance) external onlyOwner {
        emit MinQCXUpdated(minQCXBalance, _minBalance);
        minQCXBalance = _minBalance;
    }

    function setQCXToken(address _token) external onlyOwner {
        qcxToken = IERC20Upgradeable(_token);
    }

    // ============= Listing Functions =============

    function listERC721(
        address nft,
        uint256 tokenId,
        uint256 price,
        address paymentToken
    ) external nonReentrant onlyQCXHolder returns (uint256) {
        require(price > 0, "Invalid price");
        require(nft != address(0), "Invalid NFT");

        IERC721Upgradeable(nft).transferFrom(msg.sender, address(this), tokenId);

        uint256 id = ++listingCount;
        listings[id] = Listing({
            seller: msg.sender,
            nft: nft,
            tokenId: tokenId,
            amount: 1,
            price: price,
            paymentToken: paymentToken,
            is1155: false,
            active: true,
            createdAt: block.timestamp
        });

        userListingCount[msg.sender]++;

        emit Listed(id, msg.sender, nft, tokenId, price, paymentToken);
        return id;
    }

    function listERC1155(
        address nft,
        uint256 tokenId,
        uint256 amount,
        uint256 price,
        address paymentToken
    ) external nonReentrant onlyQCXHolder returns (uint256) {
        require(price > 0 && amount > 0, "Invalid params");
        require(nft != address(0), "Invalid NFT");

        IERC1155Upgradeable(nft).safeTransferFrom(
            msg.sender,
            address(this),
            tokenId,
            amount,
            ""
        );

        uint256 id = ++listingCount;
        listings[id] = Listing({
            seller: msg.sender,
            nft: nft,
            tokenId: tokenId,
            amount: amount,
            price: price,
            paymentToken: paymentToken,
            is1155: true,
            active: true,
            createdAt: block.timestamp
        });

        userListingCount[msg.sender]++;

        emit Listed(id, msg.sender, nft, tokenId, price, paymentToken);
        return id;
    }

    function buy(uint256 id) external payable nonReentrant onlyQCXHolder {
        Listing storage l = listings[id];
        require(l.active, "Inactive listing");
        require(l.seller != msg.sender, "Cannot buy own listing");

        l.active = false;

        uint256 platformFee = (l.price * platformFeeBps) / 10000;
        uint256 royaltyAmount = 0;
        address royaltyReceiver = address(0);

        // Check royalty (EIP-2981)
        try IERC2981Upgradeable(l.nft).royaltyInfo(l.tokenId, l.price)
            returns (address receiver, uint256 amount)
        {
            if (amount > 0 && receiver != address(0)) {
                royaltyAmount = amount;
                royaltyReceiver = receiver;
            }
        } catch {}

        uint256 sellerPayout = l.price - platformFee - royaltyAmount;

        // Handle payment
        if (l.paymentToken == address(0)) {
            // MATIC payment
            require(msg.value == l.price, "Wrong price");
            
            payable(feeRecipient).transfer(platformFee);
            if (royaltyAmount > 0) {
                payable(royaltyReceiver).transfer(royaltyAmount);
            }
            payable(l.seller).transfer(sellerPayout);
        } else {
            // ERC20 payment
            IERC20Upgradeable token = IERC20Upgradeable(l.paymentToken);
            
            require(token.transferFrom(msg.sender, feeRecipient, platformFee), "Fee transfer failed");
            if (royaltyAmount > 0) {
                require(token.transferFrom(msg.sender, royaltyReceiver, royaltyAmount), "Royalty transfer failed");
            }
            require(token.transferFrom(msg.sender, l.seller, sellerPayout), "Seller transfer failed");
        }

        // Transfer NFT
        if (l.is1155) {
            IERC1155Upgradeable(l.nft).safeTransferFrom(
                address(this),
                msg.sender,
                l.tokenId,
                l.amount,
                ""
            );
        } else {
            IERC721Upgradeable(l.nft).transferFrom(
                address(this),
                msg.sender,
                l.tokenId
            );
        }

        // Update stats
        userSaleCount[l.seller]++;
        userTotalVolume[l.seller] += l.price;

        emit Purchased(id, msg.sender, l.seller, l.price, platformFee, royaltyAmount);
    }

    function cancelListing(uint256 id) external nonReentrant {
        Listing storage l = listings[id];
        require(msg.sender == l.seller, "Not seller");
        require(l.active, "Inactive");

        l.active = false;

        if (l.is1155) {
            IERC1155Upgradeable(l.nft).safeTransferFrom(
                address(this),
                msg.sender,
                l.tokenId,
                l.amount,
                ""
            );
        } else {
            IERC721Upgradeable(l.nft).transferFrom(
                address(this),
                msg.sender,
                l.tokenId
            );
        }

        emit ListingCancelled(id, msg.sender);
    }

    // ============= P2P Trade Functions =============

    function createTrade(
        address offerNft,
        uint256 offerTokenId,
        uint256 offerAmount,
        bool offerIs1155,
        address wantNft,
        uint256 wantTokenId,
        uint256 wantAmount,
        bool wantIs1155,
        address wantToken,
        uint256 duration
    ) external nonReentrant onlyQCXHolder returns (uint256) {
        require(offerNft != address(0), "Invalid offer NFT");
        require(wantNft != address(0) || wantToken != address(0), "Must want something");
        require(duration > 0 && duration <= 30 days, "Invalid duration");

        // Transfer offer NFT to contract
        if (offerIs1155) {
            IERC1155Upgradeable(offerNft).safeTransferFrom(
                msg.sender,
                address(this),
                offerTokenId,
                offerAmount,
                ""
            );
        } else {
            IERC721Upgradeable(offerNft).transferFrom(msg.sender, address(this), offerTokenId);
        }

        uint256 id = ++tradeCount;
        trades[id] = Trade({
            maker: msg.sender,
            offerNft: offerNft,
            offerTokenId: offerTokenId,
            offerAmount: offerAmount,
            offerIs1155: offerIs1155,
            wantNft: wantNft,
            wantTokenId: wantTokenId,
            wantAmount: wantAmount,
            wantIs1155: wantIs1155,
            wantToken: wantToken,
            active: true,
            createdAt: block.timestamp,
            expiresAt: block.timestamp + duration
        });

        emit TradeCreated(id, msg.sender, offerNft, offerTokenId);
        return id;
    }

    function acceptTrade(uint256 id) external nonReentrant onlyQCXHolder {
        Trade storage t = trades[id];
        require(t.active, "Inactive trade");
        require(block.timestamp < t.expiresAt, "Trade expired");
        require(t.maker != msg.sender, "Cannot accept own trade");

        t.active = false;

        // Calculate and transfer platform fee
        uint256 platformFee = 0;

        // Transfer what taker offers to maker
        if (t.wantNft != address(0)) {
            // NFT swap
            if (t.wantIs1155) {
                IERC1155Upgradeable(t.wantNft).safeTransferFrom(
                    msg.sender,
                    t.maker,
                    t.wantTokenId,
                    t.wantAmount,
                    ""
                );
            } else {
                IERC721Upgradeable(t.wantNft).transferFrom(msg.sender, t.maker, t.wantTokenId);
            }
        } else {
            // Token payment
            platformFee = (t.wantAmount * platformFeeBps) / 10000;
            uint256 makerPayout = t.wantAmount - platformFee;
            
            IERC20Upgradeable token = IERC20Upgradeable(t.wantToken);
            require(token.transferFrom(msg.sender, feeRecipient, platformFee), "Fee transfer failed");
            require(token.transferFrom(msg.sender, t.maker, makerPayout), "Maker transfer failed");
        }

        // Transfer offer NFT to taker
        if (t.offerIs1155) {
            IERC1155Upgradeable(t.offerNft).safeTransferFrom(
                address(this),
                msg.sender,
                t.offerTokenId,
                t.offerAmount,
                ""
            );
        } else {
            IERC721Upgradeable(t.offerNft).transferFrom(
                address(this),
                msg.sender,
                t.offerTokenId
            );
        }

        emit TradeAccepted(id, t.maker, msg.sender);
    }

    function cancelTrade(uint256 id) external nonReentrant {
        Trade storage t = trades[id];
        require(msg.sender == t.maker, "Not maker");
        require(t.active, "Inactive");

        t.active = false;

        // Return offer NFT to maker
        if (t.offerIs1155) {
            IERC1155Upgradeable(t.offerNft).safeTransferFrom(
                address(this),
                msg.sender,
                t.offerTokenId,
                t.offerAmount,
                ""
            );
        } else {
            IERC721Upgradeable(t.offerNft).transferFrom(
                address(this),
                msg.sender,
                t.offerTokenId
            );
        }

        emit TradeCancelled(id, msg.sender);
    }

    // ============= View Functions =============

    function getListing(uint256 id) external view returns (Listing memory) {
        return listings[id];
    }

    function getTrade(uint256 id) external view returns (Trade memory) {
        return trades[id];
    }

    function getActiveListings(uint256 offset, uint256 limit) 
        external view returns (Listing[] memory, uint256[] memory) 
    {
        uint256 count = 0;
        for (uint256 i = 1; i <= listingCount && count < limit; i++) {
            if (listings[i].active) count++;
        }

        Listing[] memory result = new Listing[](count);
        uint256[] memory ids = new uint256[](count);
        uint256 index = 0;
        uint256 skipped = 0;

        for (uint256 i = 1; i <= listingCount && index < count; i++) {
            if (listings[i].active) {
                if (skipped >= offset) {
                    result[index] = listings[i];
                    ids[index] = i;
                    index++;
                } else {
                    skipped++;
                }
            }
        }

        return (result, ids);
    }

    function getUserStats(address user) external view returns (
        uint256 listingCnt,
        uint256 saleCnt,
        uint256 totalVolume,
        uint256 qcxBalance
    ) {
        listingCnt = userListingCount[user];
        saleCnt = userSaleCount[user];
        totalVolume = userTotalVolume[user];
        qcxBalance = address(qcxToken) != address(0) ? qcxToken.balanceOf(user) : 0;
    }

    // ============= UUPS Upgrade =============

    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}

    // ============= ERC1155 Receiver =============

    function onERC1155Received(
        address,
        address,
        uint256,
        uint256,
        bytes memory
    ) external pure returns (bytes4) {
        return this.onERC1155Received.selector;
    }

    function onERC1155BatchReceived(
        address,
        address,
        uint256[] memory,
        uint256[] memory,
        bytes memory
    ) external pure returns (bytes4) {
        return this.onERC1155BatchReceived.selector;
    }
}
