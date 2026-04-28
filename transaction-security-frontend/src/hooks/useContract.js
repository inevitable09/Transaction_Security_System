import { useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../utils/contractABI';

// ── Status enum mirrors Solidity ────────────────────────────────────────────
export const STATUS = { 0: 'Pending', 1: 'Approved', 2: 'Rejected', 3: 'Flagged' };

// ── Helper: shorten address ─────────────────────────────────────────────────
export const shortAddr = (addr) =>
  addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : '—';

// ── Helper: format timestamp ────────────────────────────────────────────────
export const fmtTime = (ts) => {
  const d = new Date(Number(ts) * 1000);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

// ── Helper: format ETH amount ───────────────────────────────────────────────
export const fmtEth = (wei) => {
  try {
    return `${parseFloat(ethers.formatEther(wei)).toFixed(4)} ETH`;
  } catch {
    return '—';
  }
};

export function useContract() {
  const [provider,   setProvider]   = useState(null);
  const [signer,     setSigner]     = useState(null);
  const [contract,   setContract]   = useState(null);
  const [account,    setAccount]    = useState('');
  const [isAdmin,    setIsAdmin]    = useState(false);
  const [isValidator,setIsValidator]= useState(false);
  const [txns,       setTxns]       = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [txLoading,  setTxLoading]  = useState(false);

  // ── Connect Wallet ─────────────────────────────────────────────────────────
  const connect = useCallback(async () => {
    if (!window.ethereum) {
      alert('MetaMask not detected. Please install it first.');
      return;
    }

    setLoading(true);
    try {
      const _provider = new ethers.BrowserProvider(window.ethereum);
      await _provider.send('eth_requestAccounts', []);
      const _signer  = await _provider.getSigner();
      const _account = await _signer.getAddress();
      const _contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, _signer);

      const adminAddr = await _contract.admin();
      const isVal     = await _contract.validators(_account);

      setProvider(_provider);
      setSigner(_signer);
      setContract(_contract);
      setAccount(_account);
      setIsAdmin(_account.toLowerCase() === adminAddr.toLowerCase());
      setIsValidator(isVal);

      // Load transactions
      await loadTransactions(_contract);

      // Listen to events
      _contract.on('TransactionCreated', () => loadTransactions(_contract));
      _contract.on('TransactionValidated', () => loadTransactions(_contract));
      _contract.on('FraudDetected', () => loadTransactions(_contract));
    } catch (err) {
      console.error('Connect error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Load all transactions ──────────────────────────────────────────────────
  const loadTransactions = useCallback(async (c) => {
    try {
      const raw = await (c || contract).getAllTransactions();
      const parsed = raw.map((t) => ({
        id:        Number(t.id),
        sender:    t.sender,
        receiver:  t.receiver,
        amount:    t.amount,
        amountFmt: fmtEth(t.amount),
        status:    Number(t.status),
        statusLabel: STATUS[Number(t.status)] || 'Unknown',
        timestamp: Number(t.timestamp),
        timeFmt:   fmtTime(t.timestamp),
        isFraud:   t.isFraud,
      }));
      setTxns(parsed.reverse()); // newest first
    } catch (err) {
      console.error('loadTransactions error:', err);
    }
  }, [contract]);

  // ── Create Transaction ─────────────────────────────────────────────────────
  const createTransaction = useCallback(async (receiver, amountEth) => {
    if (!contract) return { ok: false, msg: 'Not connected' };
    setTxLoading(true);
    try {
      const wei = ethers.parseEther(amountEth.toString());
      const tx  = await contract.createTransaction(receiver, wei);
      await tx.wait();
      await loadTransactions();
      return { ok: true, hash: tx.hash };
    } catch (err) {
      return { ok: false, msg: err?.reason || err?.message || 'Transaction failed' };
    } finally {
      setTxLoading(false);
    }
  }, [contract, loadTransactions]);

  // ── Validate Transaction ───────────────────────────────────────────────────
  const validateTransaction = useCallback(async (id, approve) => {
    if (!contract) return { ok: false, msg: 'Not connected' };
    setTxLoading(true);
    try {
      const tx = await contract.validateTransaction(id, approve);
      await tx.wait();
      await loadTransactions();
      return { ok: true, hash: tx.hash };
    } catch (err) {
      return { ok: false, msg: err?.reason || err?.message || 'Validation failed' };
    } finally {
      setTxLoading(false);
    }
  }, [contract, loadTransactions]);

  // ── Add Validator ──────────────────────────────────────────────────────────
  const addValidator = useCallback(async (addr) => {
    if (!contract) return { ok: false, msg: 'Not connected' };
    setTxLoading(true);
    try {
      const tx = await contract.addValidator(addr);
      await tx.wait();
      return { ok: true, hash: tx.hash };
    } catch (err) {
      return { ok: false, msg: err?.reason || err?.message || 'Failed to add validator' };
    } finally {
      setTxLoading(false);
    }
  }, [contract]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = {
    total:    txns.length,
    pending:  txns.filter(t => t.status === 0).length,
    approved: txns.filter(t => t.status === 1).length,
    rejected: txns.filter(t => t.status === 2).length,
    flagged:  txns.filter(t => t.status === 3 || t.isFraud).length,
  };

  return {
    connect,
    account,
    isAdmin,
    isValidator,
    txns,
    loading,
    txLoading,
    stats,
    createTransaction,
    validateTransaction,
    addValidator,
    refresh: () => loadTransactions(),
  };
}
