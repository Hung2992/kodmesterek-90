import { ethers, Contract, BrowserProvider, parseEther, formatEther } from 'ethers';
import { ACTIVE_CHAIN, QCX_TOKEN } from './config';

// Marketplace Contract ABI (simplified for frontend)
export const MARKETPLACE_ABI = [
  // Read functions
  'function listings(uint256) view returns (address seller, address nft, uint256 tokenId, uint256 amount, uint256 price, address paymentToken, bool is1155, bool active, uint256 createdAt)',
  'function trades(uint256) view returns (address maker, address offerNft, uint256 offerTokenId, uint256 offerAmount, bool offerIs1155, address wantNft, uint256 wantTokenId, uint256 wantAmount, bool wantIs1155, address wantToken, bool active, uint256 createdAt, uint256 expiresAt)',
  'function listingCount() view returns (uint256)',
  'function tradeCount() view returns (uint256)',
  'function platformFeeBps() view returns (uint256)',
  'function minQCXBalance() view returns (uint256)',
  'function qcxToken() view returns (address)',
  'function getUserStats(address user) view returns (uint256 listingCnt, uint256 saleCnt, uint256 totalVolume, uint256 qcxBalance)',
  
  // Write functions
  'function listERC721(address nft, uint256 tokenId, uint256 price, address paymentToken) returns (uint256)',
  'function listERC1155(address nft, uint256 tokenId, uint256 amount, uint256 price, address paymentToken) returns (uint256)',
  'function buy(uint256 id) payable',
  'function cancelListing(uint256 id)',
  'function createTrade(address offerNft, uint256 offerTokenId, uint256 offerAmount, bool offerIs1155, address wantNft, uint256 wantTokenId, uint256 wantAmount, bool wantIs1155, address wantToken, uint256 duration) returns (uint256)',
  'function acceptTrade(uint256 id)',
  'function cancelTrade(uint256 id)',
  
  // Events
  'event Listed(uint256 indexed id, address indexed seller, address indexed nft, uint256 tokenId, uint256 price, address paymentToken)',
  'event Purchased(uint256 indexed id, address indexed buyer, address indexed seller, uint256 price, uint256 platformFee, uint256 royalty)',
  'event ListingCancelled(uint256 indexed id, address indexed seller)',
  'event TradeCreated(uint256 indexed id, address indexed maker, address offerNft, uint256 offerTokenId)',
  'event TradeAccepted(uint256 indexed id, address indexed maker, address indexed taker)',
  'event TradeCancelled(uint256 indexed id, address indexed maker)',
] as const;

// ERC-721 ABI for NFT interactions
export const ERC721_ABI = [
  'function approve(address to, uint256 tokenId)',
  'function setApprovalForAll(address operator, bool approved)',
  'function isApprovedForAll(address owner, address operator) view returns (bool)',
  'function getApproved(uint256 tokenId) view returns (address)',
  'function ownerOf(uint256 tokenId) view returns (address)',
  'function balanceOf(address owner) view returns (uint256)',
  'function tokenURI(uint256 tokenId) view returns (string)',
  'function name() view returns (string)',
  'function symbol() view returns (string)',
] as const;

// ERC-1155 ABI
export const ERC1155_ABI = [
  'function setApprovalForAll(address operator, bool approved)',
  'function isApprovedForAll(address owner, address operator) view returns (bool)',
  'function balanceOf(address account, uint256 id) view returns (uint256)',
  'function uri(uint256 id) view returns (string)',
] as const;

// Contract addresses - update after deployment
export const MARKETPLACE_ADDRESS = '0x0000000000000000000000000000000000000000' as `0x${string}`;

export interface Listing {
  id: number;
  seller: string;
  nft: string;
  tokenId: bigint;
  amount: bigint;
  price: bigint;
  paymentToken: string;
  is1155: boolean;
  active: boolean;
  createdAt: bigint;
  // Metadata (fetched separately)
  name?: string;
  image?: string;
  description?: string;
}

export interface Trade {
  id: number;
  maker: string;
  offerNft: string;
  offerTokenId: bigint;
  offerAmount: bigint;
  offerIs1155: boolean;
  wantNft: string;
  wantTokenId: bigint;
  wantAmount: bigint;
  wantIs1155: boolean;
  wantToken: string;
  active: boolean;
  createdAt: bigint;
  expiresAt: bigint;
}

export interface UserStats {
  listingCount: bigint;
  saleCount: bigint;
  totalVolume: bigint;
  qcxBalance: bigint;
}

// Get marketplace contract instance
export async function getMarketplaceContract(signer?: ethers.Signer): Promise<Contract> {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('MetaMask not installed');
  }
  
  const provider = new BrowserProvider(window.ethereum);
  const contractSigner = signer || await provider.getSigner();
  
  return new Contract(MARKETPLACE_ADDRESS, MARKETPLACE_ABI, contractSigner);
}

// Get read-only marketplace contract
export async function getMarketplaceReadOnly(): Promise<Contract> {
  const provider = new ethers.JsonRpcProvider(ACTIVE_CHAIN.rpcUrl);
  return new Contract(MARKETPLACE_ADDRESS, MARKETPLACE_ABI, provider);
}

// Get ERC-721 contract
export async function getERC721Contract(address: string, signer?: ethers.Signer): Promise<Contract> {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('MetaMask not installed');
  }
  
  const provider = new BrowserProvider(window.ethereum);
  const contractSigner = signer || await provider.getSigner();
  
  return new Contract(address, ERC721_ABI, contractSigner);
}

// Get ERC-1155 contract
export async function getERC1155Contract(address: string, signer?: ethers.Signer): Promise<Contract> {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('MetaMask not installed');
  }
  
  const provider = new BrowserProvider(window.ethereum);
  const contractSigner = signer || await provider.getSigner();
  
  return new Contract(address, ERC1155_ABI, contractSigner);
}

// ============= Listing Functions =============

export async function listNFT(
  nftAddress: string,
  tokenId: string | number,
  price: string,
  paymentToken: string = ethers.ZeroAddress,
  is1155: boolean = false,
  amount: number = 1
): Promise<{ txHash: string; listingId: number }> {
  const marketplace = await getMarketplaceContract();
  const priceWei = parseEther(price);
  
  // First approve the NFT
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const signerAddress = await signer.getAddress();
  
  if (is1155) {
    const nft = await getERC1155Contract(nftAddress);
    const isApproved = await nft.isApprovedForAll(signerAddress, MARKETPLACE_ADDRESS);
    if (!isApproved) {
      const approveTx = await nft.setApprovalForAll(MARKETPLACE_ADDRESS, true);
      await approveTx.wait();
    }
    
    const tx = await marketplace.listERC1155(nftAddress, tokenId, amount, priceWei, paymentToken);
    const receipt = await tx.wait();
    
    // Parse listing ID from event
    const event = receipt.logs.find((log: any) => {
      try {
        const parsed = marketplace.interface.parseLog(log);
        return parsed?.name === 'Listed';
      } catch { return false; }
    });
    
    const listingId = event ? marketplace.interface.parseLog(event)?.args[0] : 0;
    
    return { txHash: receipt.hash, listingId: Number(listingId) };
  } else {
    const nft = await getERC721Contract(nftAddress);
    const approveTx = await nft.approve(MARKETPLACE_ADDRESS, tokenId);
    await approveTx.wait();
    
    const tx = await marketplace.listERC721(nftAddress, tokenId, priceWei, paymentToken);
    const receipt = await tx.wait();
    
    const event = receipt.logs.find((log: any) => {
      try {
        const parsed = marketplace.interface.parseLog(log);
        return parsed?.name === 'Listed';
      } catch { return false; }
    });
    
    const listingId = event ? marketplace.interface.parseLog(event)?.args[0] : 0;
    
    return { txHash: receipt.hash, listingId: Number(listingId) };
  }
}

export async function buyListing(listingId: number): Promise<string> {
  const marketplace = await getMarketplaceContract();
  const listing = await marketplace.listings(listingId);
  
  const isNativePayment = listing.paymentToken === ethers.ZeroAddress;
  
  if (isNativePayment) {
    const tx = await marketplace.buy(listingId, { value: listing.price });
    const receipt = await tx.wait();
    return receipt.hash;
  } else {
    // For ERC20, need to approve first
    const token = new Contract(listing.paymentToken, [
      'function approve(address spender, uint256 amount) returns (bool)',
      'function allowance(address owner, address spender) view returns (uint256)'
    ], await marketplace.runner);
    
    const signer = await new BrowserProvider(window.ethereum).getSigner();
    const allowance = await token.allowance(await signer.getAddress(), MARKETPLACE_ADDRESS);
    
    if (allowance < listing.price) {
      const approveTx = await token.approve(MARKETPLACE_ADDRESS, listing.price);
      await approveTx.wait();
    }
    
    const tx = await marketplace.buy(listingId);
    const receipt = await tx.wait();
    return receipt.hash;
  }
}

export async function cancelListing(listingId: number): Promise<string> {
  const marketplace = await getMarketplaceContract();
  const tx = await marketplace.cancelListing(listingId);
  const receipt = await tx.wait();
  return receipt.hash;
}

// ============= Trade Functions =============

export async function createTrade(
  offerNft: string,
  offerTokenId: string | number,
  offerAmount: number,
  offerIs1155: boolean,
  wantNft: string,
  wantTokenId: string | number,
  wantAmount: string | number,
  wantIs1155: boolean,
  wantToken: string,
  durationDays: number = 7
): Promise<{ txHash: string; tradeId: number }> {
  const marketplace = await getMarketplaceContract();
  const duration = durationDays * 24 * 60 * 60; // Convert to seconds
  
  // Approve offer NFT
  if (offerIs1155) {
    const nft = await getERC1155Contract(offerNft);
    const isApproved = await nft.isApprovedForAll(
      await new BrowserProvider(window.ethereum).getSigner().then(s => s.getAddress()),
      MARKETPLACE_ADDRESS
    );
    if (!isApproved) {
      const approveTx = await nft.setApprovalForAll(MARKETPLACE_ADDRESS, true);
      await approveTx.wait();
    }
  } else {
    const nft = await getERC721Contract(offerNft);
    const approveTx = await nft.approve(MARKETPLACE_ADDRESS, offerTokenId);
    await approveTx.wait();
  }
  
  const wantAmountParsed = wantToken !== ethers.ZeroAddress && wantToken !== '' 
    ? parseEther(String(wantAmount)) 
    : BigInt(wantAmount);
  
  const tx = await marketplace.createTrade(
    offerNft,
    offerTokenId,
    offerAmount,
    offerIs1155,
    wantNft || ethers.ZeroAddress,
    wantTokenId || 0,
    wantAmountParsed,
    wantIs1155,
    wantToken || ethers.ZeroAddress,
    duration
  );
  
  const receipt = await tx.wait();
  
  const event = receipt.logs.find((log: any) => {
    try {
      const parsed = marketplace.interface.parseLog(log);
      return parsed?.name === 'TradeCreated';
    } catch { return false; }
  });
  
  const tradeId = event ? marketplace.interface.parseLog(event)?.args[0] : 0;
  
  return { txHash: receipt.hash, tradeId: Number(tradeId) };
}

export async function acceptTrade(tradeId: number): Promise<string> {
  const marketplace = await getMarketplaceContract();
  const trade = await marketplace.trades(tradeId);
  
  // If trade wants NFT, approve it
  if (trade.wantNft !== ethers.ZeroAddress) {
    if (trade.wantIs1155) {
      const nft = await getERC1155Contract(trade.wantNft);
      const signer = await new BrowserProvider(window.ethereum).getSigner();
      const isApproved = await nft.isApprovedForAll(await signer.getAddress(), MARKETPLACE_ADDRESS);
      if (!isApproved) {
        const approveTx = await nft.setApprovalForAll(MARKETPLACE_ADDRESS, true);
        await approveTx.wait();
      }
    } else {
      const nft = await getERC721Contract(trade.wantNft);
      const approveTx = await nft.approve(MARKETPLACE_ADDRESS, trade.wantTokenId);
      await approveTx.wait();
    }
  } else if (trade.wantToken !== ethers.ZeroAddress) {
    // Approve token payment
    const token = new Contract(trade.wantToken, [
      'function approve(address spender, uint256 amount) returns (bool)'
    ], await marketplace.runner);
    
    const approveTx = await token.approve(MARKETPLACE_ADDRESS, trade.wantAmount);
    await approveTx.wait();
  }
  
  const tx = await marketplace.acceptTrade(tradeId);
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function cancelTrade(tradeId: number): Promise<string> {
  const marketplace = await getMarketplaceContract();
  const tx = await marketplace.cancelTrade(tradeId);
  const receipt = await tx.wait();
  return receipt.hash;
}

// ============= Read Functions =============

export async function getListings(offset: number = 0, limit: number = 20): Promise<Listing[]> {
  try {
    const marketplace = await getMarketplaceReadOnly();
    const count = await marketplace.listingCount();
    
    const listings: Listing[] = [];
    const end = Math.min(Number(count), offset + limit);
    
    for (let i = offset + 1; i <= end; i++) {
      const listing = await marketplace.listings(i);
      if (listing.active) {
        listings.push({
          id: i,
          seller: listing.seller,
          nft: listing.nft,
          tokenId: listing.tokenId,
          amount: listing.amount,
          price: listing.price,
          paymentToken: listing.paymentToken,
          is1155: listing.is1155,
          active: listing.active,
          createdAt: listing.createdAt,
        });
      }
    }
    
    return listings;
  } catch (error) {
    console.error('Error fetching listings:', error);
    return [];
  }
}

export async function getListing(id: number): Promise<Listing | null> {
  try {
    const marketplace = await getMarketplaceReadOnly();
    const listing = await marketplace.listings(id);
    
    return {
      id,
      seller: listing.seller,
      nft: listing.nft,
      tokenId: listing.tokenId,
      amount: listing.amount,
      price: listing.price,
      paymentToken: listing.paymentToken,
      is1155: listing.is1155,
      active: listing.active,
      createdAt: listing.createdAt,
    };
  } catch (error) {
    console.error('Error fetching listing:', error);
    return null;
  }
}

export async function getUserStats(address: string): Promise<UserStats | null> {
  try {
    const marketplace = await getMarketplaceReadOnly();
    const stats = await marketplace.getUserStats(address);
    
    return {
      listingCount: stats.listingCnt,
      saleCount: stats.saleCnt,
      totalVolume: stats.totalVolume,
      qcxBalance: stats.qcxBalance,
    };
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return null;
  }
}

// ============= Utility Functions =============

export function formatPrice(price: bigint): string {
  return formatEther(price);
}

export function isMarketplaceDeployed(): boolean {
  return MARKETPLACE_ADDRESS !== '0x0000000000000000000000000000000000000000';
}
