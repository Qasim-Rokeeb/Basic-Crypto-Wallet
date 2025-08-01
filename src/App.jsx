import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const BasicWallet = () => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [walletBalance, setWalletBalance] = useState('0');
  const [accountBalance, setAccountBalance] = useState('0');
  const [transactions, setTransactions] = useState([]);
  
  // Form states
  const [depositAmount, setDepositAmount] = useState('');
  const [depositDescription, setDepositDescription] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawDescription, setWithdrawDescription] = useState('');

  const CONTRACT_ADDRESS = "0x5d7115eE25a4e7aFDBD4AeA0076DcfD5De9249A5";
  
  const CONTRACT_ABI = [
    "function deposit(string memory description) external payable",
    "function withdraw(address payable to, uint256 amount, string memory description) external",
    "function getBalance() external view returns (uint256)",
    "function getTransactionCount() external view returns (uint256)",
    "function getTransaction(uint256 index) external view returns (address, uint256, uint256, string, bool)",
    "function owner() external view returns (address)",
    "event Deposit(address indexed from, uint256 amount, string description)",
    "event Withdrawal(address indexed to, uint256 amount, string description)"
  ];

  useEffect(() => {
    connectWallet();
  }, []);

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        const signer = await provider.getSigner();
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        setProvider(provider);
        setSigner(signer);
        setContract(contract);
        setAccount(accounts[0]);
        
        loadData(contract, provider, accounts[0]);
      } catch (error) {
        console.error("Error connecting wallet:", error);
      }
    }
  };

  const loadData = async (contractInstance, providerInstance, account) => {
    try {
      const walletBalance = await contractInstance.getBalance();
      const accountBalance = await providerInstance.getBalance(account);
      const txCount = await contractInstance.getTransactionCount();
      
      setWalletBalance(ethers.formatEther(walletBalance));
      setAccountBalance(ethers.formatEther(accountBalance));
      
      const txs = [];
      for (let i = 0; i < txCount; i++) {
        const tx = await contractInstance.getTransaction(i);
        txs.push({
          to: tx[0],
          amount: ethers.formatEther(tx[1]),
          timestamp: new Date(Number(tx[2]) * 1000).toLocaleString(),
          description: tx[3],
          isIncoming: tx[4]
        });
      }
      setTransactions(txs.reverse());
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const handleDeposit = async () => {
    if (!contract || !depositAmount) return;
    
    setLoading(true);
    try {
      const tx = await contract.deposit(depositDescription || "Deposit", {
        value: ethers.parseEther(depositAmount)
      });
      await tx.wait();
      
      setTimeout(() => loadData(contract, provider, account), 2000);
      setDepositAmount('');
      setDepositDescription('');
      alert("Deposit successful!");
    } catch (error) {
      console.error("Error depositing:", error);
      alert("Error depositing: " + error.message);
    }
    setLoading(false);
  };

  const handleWithdraw = async () => {
    if (!contract || !withdrawAmount || !withdrawAddress) return;
    
    setLoading(true);
    try {
      const tx = await contract.withdraw(
        withdrawAddress,
        ethers.parseEther(withdrawAmount),
        withdrawDescription || "Withdrawal"
      );
      await tx.wait();
      
      setTimeout(() => loadData(contract, provider, account), 2000);
      setWithdrawAmount('');
      setWithdrawAddress('');
      setWithdrawDescription('');
      alert("Withdrawal successful!");
    } catch (error) {
      console.error("Error withdrawing:", error);
      alert("Error withdrawing: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
            Basic Wallet
          </h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Wallet Operations */}
            <div className="space-y-6">
              {/* Balance Cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Wallet Balance</h3>
                  <p className="text-2xl font-bold text-green-600">{walletBalance} ETH</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Account Balance</h3>
                  <p className="text-2xl font-bold text-blue-600">{accountBalance} ETH</p>
                </div>
              </div>

              {/* Deposit Section */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Deposit ETH</h2>
                <div className="space-y-4">
                  <input
                    type="number"
                    step="0.001"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="Amount in ETH"
                  />
                  <input
                    type="text"
                    value={depositDescription}
                    onChange={(e) => setDepositDescription(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="Description (optional)"
                  />
                  <button
                    onClick={handleDeposit}
                    disabled={loading || !depositAmount}
                    className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {loading ? 'Depositing...' : 'Deposit'}
                  </button>
                </div>
              </div>

              {/* Withdraw Section */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Withdraw ETH</h2>
                <div className="space-y-4">
                  <input
                    type="text"
                    value={withdrawAddress}
                    onChange={(e) => setWithdrawAddress(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    placeholder="Recipient address"
                  />
                  <input
                    type="number"
                    step="0.001"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    placeholder="Amount in ETH"
                  />
                  <input
                    type="text"
                    value={withdrawDescription}
                    onChange={(e) => setWithdrawDescription(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    placeholder="Description (optional)"
                  />
                  <button
                    onClick={handleWithdraw}
                    disabled={loading || !withdrawAmount || !withdrawAddress}
                    className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50"
                  >
                    {loading ? 'Withdrawing...' : 'Withdraw'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column - Transaction History */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Transaction History ({transactions.length})
              </h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {transactions.map((tx, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      tx.isIncoming 
                        ? 'border-green-200 bg-green-50' 
                        : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`font-medium ${
                        tx.isIncoming ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {tx.isIncoming ? '+' : '-'}{tx.amount} ETH
                      </span>
                      <span className="text-xs text-gray-500">{tx.timestamp}</span>
                    </div>
                    {!tx.isIncoming && (
                      <p className="text-sm text-gray-600 mb-1">
                        To: {tx.to.slice(0, 6)}...{tx.to.slice(-4)}
                      </p>
                    )}
                    <p className="text-sm text-gray-700">{tx.description}</p>
                  </div>
                ))}
                {transactions.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No transactions yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicWallet;