import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { BrowserProvider, JsonRpcSigner, formatEther, parseEther, Contract } from 'ethers';
import { ACTIVE_CHAIN, QCX_TOKEN, SUBSCRIPTION_PRICES, SubscriptionTier, BillingPeriod, TierEnum } from '@/lib/web3/config';
import { ERC20_ABI, QCX_CONTRACT_ABI } from '@/lib/web3/contracts';
import { toast } from 'sonner';

interface Web3ContextType {
  address: string | null;
  isConnecting: boolean;
  isConnected: boolean;
  chainId: number | null;
  balance: string;
  qcxBalance: string;
  qcxAllowance: string;
  needsApproval: (tier: SubscriptionTier, period: BillingPeriod) => boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchToPolygon: () => Promise<void>;
  payWithQCX: (tier: SubscriptionTier, period: BillingPeriod) => Promise<string | null>;
  approveQCX: (amount: string) => Promise<boolean>;
  refreshAllowance: () => Promise<void>;
}

const Web3Context = createContext<Web3ContextType | null>(null);

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

interface Web3ProviderProps {
  children: React.ReactNode;
}

export const Web3Provider: React.FC<Web3ProviderProps> = ({ children }) => {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [chainId, setChainId] = useState<number | null>(null);
  const [balance, setBalance] = useState('0');
  const [qcxBalance, setQcxBalance] = useState('0');
  const [qcxAllowance, setQcxAllowance] = useState('0');
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);

  const isConnected = !!address;

  // Check if approval is needed for a specific tier/period
  const needsApproval = useCallback((tier: SubscriptionTier, period: BillingPeriod): boolean => {
    const price = SUBSCRIPTION_PRICES[tier][period];
    return parseFloat(qcxAllowance) < price;
  }, [qcxAllowance]);

  const updateBalances = useCallback(async (addr: string, prov: BrowserProvider) => {
    try {
      // Get MATIC balance
      const maticBalance = await prov.getBalance(addr);
      setBalance(formatEther(maticBalance));

      // Get QCX balance and allowance if token address is set
      if (QCX_TOKEN.address !== '0x0000000000000000000000000000000000000000') {
        const tokenContract = new Contract(QCX_TOKEN.address, ERC20_ABI, prov);
        const tokenBalance = await tokenContract.balanceOf(addr);
        setQcxBalance(formatEther(tokenBalance));
        
        // Get allowance for the QCX contract (spender = contract itself for purchaseSubscription)
        const allowance = await tokenContract.allowance(addr, QCX_TOKEN.address);
        setQcxAllowance(formatEther(allowance));
      }
    } catch (error) {
      console.error('Error fetching balances:', error);
    }
  }, []);

  const connect = useCallback(async () => {
    if (typeof window.ethereum === 'undefined') {
      toast.error('MetaMask nincs telepítve', {
        description: 'Kérlek telepítsd a MetaMask bővítményt!'
      });
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    setIsConnecting(true);
    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send('eth_requestAccounts', []);
      
      if (accounts.length > 0) {
        const signerInstance = await browserProvider.getSigner();
        const network = await browserProvider.getNetwork();
        
        setProvider(browserProvider);
        setSigner(signerInstance);
        setAddress(accounts[0]);
        setChainId(Number(network.chainId));
        
        await updateBalances(accounts[0], browserProvider);
        
        toast.success('Wallet csatlakoztatva', {
          description: `${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`
        });
      }
    } catch (error: any) {
      console.error('Connection error:', error);
      toast.error('Csatlakozási hiba', {
        description: error.message || 'Nem sikerült csatlakozni a wallethez'
      });
    } finally {
      setIsConnecting(false);
    }
  }, [updateBalances]);

  const disconnect = useCallback(() => {
    setAddress(null);
    setChainId(null);
    setBalance('0');
    setQcxBalance('0');
    setProvider(null);
    setSigner(null);
    toast.info('Wallet lecsatlakoztatva');
  }, []);

  const switchToPolygon = useCallback(async () => {
    if (!window.ethereum) return;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${ACTIVE_CHAIN.chainId.toString(16)}` }],
      });
    } catch (switchError: any) {
      // Chain not added, add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: `0x${ACTIVE_CHAIN.chainId.toString(16)}`,
              chainName: ACTIVE_CHAIN.name,
              nativeCurrency: {
                name: ACTIVE_CHAIN.currency,
                symbol: ACTIVE_CHAIN.currency,
                decimals: 18
              },
              rpcUrls: [ACTIVE_CHAIN.rpcUrl],
              blockExplorerUrls: [ACTIVE_CHAIN.explorerUrl]
            }],
          });
        } catch (addError) {
          console.error('Error adding chain:', addError);
          toast.error('Hálózat hozzáadása sikertelen');
        }
      }
    }
  }, []);

  // Refresh allowance manually
  const refreshAllowance = useCallback(async () => {
    if (!provider || !address) return;
    
    if (QCX_TOKEN.address === '0x0000000000000000000000000000000000000000') {
      return;
    }

    try {
      const tokenContract = new Contract(QCX_TOKEN.address, ERC20_ABI, provider);
      const allowance = await tokenContract.allowance(address, QCX_TOKEN.address);
      setQcxAllowance(formatEther(allowance));
    } catch (error) {
      console.error('Error refreshing allowance:', error);
    }
  }, [provider, address]);

  // Approve QCX tokens for the contract (manual approval)
  const approveQCX = useCallback(async (amount: string): Promise<boolean> => {
    if (!signer || !address) {
      toast.error('Wallet nincs csatlakoztatva');
      return false;
    }

    if (QCX_TOKEN.address === '0x0000000000000000000000000000000000000000') {
      toast.error('QCX token még nincs telepítve');
      return false;
    }

    try {
      toast.loading('Jóváhagyás kérése...', { id: 'approve' });
      
      const tokenContract = new Contract(QCX_TOKEN.address, ERC20_ABI, signer);
      const amountWei = parseEther(amount);
      
      // Approve the QCX contract (which is both token and subscription manager)
      const tx = await tokenContract.approve(QCX_TOKEN.address, amountWei);
      
      toast.loading('Jóváhagyás feldolgozása...', { id: 'approve' });
      await tx.wait();
      
      // Refresh allowance after approval
      await refreshAllowance();
      
      toast.success('Jóváhagyás sikeres!', { id: 'approve' });
      return true;
    } catch (error: any) {
      console.error('Approval error:', error);
      toast.error('Jóváhagyás sikertelen', {
        id: 'approve',
        description: error.reason || error.message
      });
      return false;
    }
  }, [signer, address, refreshAllowance]);

  const payWithQCX = useCallback(async (tier: SubscriptionTier, period: BillingPeriod): Promise<string | null> => {
    if (!signer || !address) {
      toast.error('Wallet nincs csatlakoztatva');
      return null;
    }

    const price = SUBSCRIPTION_PRICES[tier][period];
    const amount = parseEther(price.toString());

    try {
      // Check if we have a real token address
      if (QCX_TOKEN.address === '0x0000000000000000000000000000000000000000') {
        toast.error('QCX token még nincs telepítve', {
          description: 'Demo módban fut az alkalmazás'
        });
        return null;
      }

      const tokenContract = new Contract(QCX_TOKEN.address, QCX_CONTRACT_ABI, signer);
      
      // Check balance
      const currentBalance = await tokenContract.balanceOf(address);
      if (currentBalance < amount) {
        toast.error('Nincs elég QCX token', {
          description: `Szükséges: ${price} QCX`
        });
        return null;
      }

      // Check allowance - only approve if needed
      const currentAllowance = await tokenContract.allowance(address, QCX_TOKEN.address);
      if (currentAllowance < amount) {
        toast.loading('Jóváhagyás szükséges...', { id: 'payment' });
        
        // Request approval for exact amount needed
        const approveTx = await tokenContract.approve(QCX_TOKEN.address, amount);
        await approveTx.wait();
        
        // Update allowance state
        await refreshAllowance();
        
        toast.success('Jóváhagyás sikeres!', { id: 'payment' });
      }

      toast.loading('Előfizetés vásárlása...', { id: 'payment' });

      // Call purchaseSubscription with tier enum value
      const tierValue = TierEnum[tier];
      const isYearly = period === 'yearly';
      
      const tx = await tokenContract.purchaseSubscription(tierValue, isYearly);
      
      toast.loading('Tranzakció feldolgozása...', { id: 'payment' });
      
      const receipt = await tx.wait();
      
      toast.success('Előfizetés sikeres!', {
        id: 'payment',
        description: `${price} QCX - ${SUBSCRIPTION_PRICES[tier].name} ${period === 'monthly' ? 'havi' : 'éves'}`
      });

      // Update balances and allowance
      await updateBalances(address, provider!);

      return receipt.hash;
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error('Fizetés sikertelen', {
        id: 'payment',
        description: error.reason || error.message || 'Ismeretlen hiba'
      });
      return null;
    }
  }, [signer, address, provider, updateBalances, refreshAllowance]);

  // Listen for account and chain changes
  useEffect(() => {
    if (typeof window.ethereum === 'undefined') return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else if (accounts[0] !== address) {
        setAddress(accounts[0]);
        if (provider) {
          updateBalances(accounts[0], provider);
        }
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      setChainId(parseInt(chainIdHex, 16));
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener('chainChanged', handleChainChanged);
    };
  }, [address, provider, disconnect, updateBalances]);

  // Auto-connect if previously connected
  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            connect();
          }
        } catch (error) {
          console.error('Auto-connect error:', error);
        }
      }
    };
    checkConnection();
  }, [connect]);

  return (
    <Web3Context.Provider value={{
      address,
      isConnecting,
      isConnected,
      chainId,
      balance,
      qcxBalance,
      qcxAllowance,
      needsApproval,
      connect,
      disconnect,
      switchToPolygon,
      payWithQCX,
      approveQCX,
      refreshAllowance
    }}>
      {children}
    </Web3Context.Provider>
  );
};

// Extend Window interface for ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
