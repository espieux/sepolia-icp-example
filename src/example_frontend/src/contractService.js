import { ethers } from 'ethers';

// Your Counter contract ABI
const COUNTER_ABI = [
  {
    "inputs": [],
    "name": "inc",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "by",
        "type": "uint256"
      }
    ],
    "name": "incBy",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "x",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "by",
        "type": "uint256"
      }
    ],
    "name": "Increment",
    "type": "event"
  }
];

// You'll need to replace this with your actual deployed contract address
const CONTRACT_ADDRESS = "0x45a9549a390aeC57f1eC3860CEF448AC77c1a617";

class ContractService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.isConnected = false;
  }

  // Connect to MetaMask wallet
  async connectWallet() {
    try {
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask is not installed!');
      }

      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      // Create provider and signer
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();
      
      // Check if we're on Sepolia network (chain ID 11155111)
      const network = await this.provider.getNetwork();
      if (network.chainId !== 11155111n) {
        throw new Error('Please switch to Sepolia network');
      }
      
      // Create contract instance
      this.contract = new ethers.Contract(CONTRACT_ADDRESS, COUNTER_ABI, this.signer);
      this.isConnected = true;
      
      return await this.signer.getAddress();
    } catch (error) {
      console.error('Error connecting wallet:', error);
      throw error;
    }
  }

  // Get current counter value
  async getCounterValue() {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized. Please connect wallet first.');
      }
      
      const value = await this.contract.x();
      return value.toString();
    } catch (error) {
      console.error('Error getting counter value:', error);
      throw error;
    }
  }

  // Increment counter by 1
  async increment() {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized. Please connect wallet first.');
      }
      
      const tx = await this.contract.inc();
      console.log('Transaction sent:', tx.hash);
      
      // Wait for transaction to be mined
      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt);
      
      return receipt;
    } catch (error) {
      console.error('Error incrementing counter:', error);
      throw error;
    }
  }

  // Increment counter by specific amount
  async incrementBy(amount) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized. Please connect wallet first.');
      }
      
      if (amount <= 0) {
        throw new Error('Amount must be positive');
      }
      
      const tx = await this.contract.incBy(amount);
      console.log('Transaction sent:', tx.hash);
      
      // Wait for transaction to be mined
      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt);
      
      return receipt;
    } catch (error) {
      console.error('Error incrementing counter by amount:', error);
      throw error;
    }
  }

  // Listen to Increment events
  async listenToEvents(callback) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized. Please connect wallet first.');
      }
      
      this.contract.on('Increment', (by, event) => {
        console.log('Increment event:', { by: by.toString(), event });
        if (callback) {
          callback(by.toString());
        }
      });
    } catch (error) {
      console.error('Error listening to events:', error);
      throw error;
    }
  }

  // Stop listening to events
  removeAllListeners() {
    if (this.contract) {
      this.contract.removeAllListeners();
    }
  }

  // Get wallet address
  async getWalletAddress() {
    if (this.signer) {
      return await this.signer.getAddress();
    }
    return null;
  }
}

export default ContractService;
