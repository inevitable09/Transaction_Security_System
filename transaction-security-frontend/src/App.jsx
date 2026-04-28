import React, { useState, useCallback } from 'react';
import Navbar from './components/Navbar.jsx';
import StatsBar from './components/StatsBar.jsx';
import CreateTransaction from './components/CreateTransaction.jsx';
import ValidateTransaction from './components/ValidateTransaction.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import TransactionTable from './components/TransactionTable.jsx';
import ToastNotification from './components/ToastNotification.jsx';
import { useContract } from './hooks/useContract.js';

// ── Toast helper ─────────────────────────────────────────────────────────────
let _toastId = 0;

export default function App() {
  const {
    connect, account, isAdmin, isValidator,
    txns, loading, txLoading, stats,
    createTransaction, validateTransaction, addValidator, refresh,
  } = useContract();

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, title, message) => {
    const id = ++_toastId;
    setToasts(prev => [...prev, { id, type, title, message }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // ── Wrapped actions that fire toasts ────────────────────────────────────────
  const handleCreate = async (receiver, amount) => {
    const result = await createTransaction(receiver, amount);
    if (result.ok) {
      addToast('success', 'Transaction Broadcast', `Tx confirmed · ${result.hash?.slice(0, 18)}…`);
    } else {
      addToast('error', 'Transaction Failed', result.msg);
    }
    return result;
  };

  const handleValidate = async (id, approve) => {
    const result = await validateTransaction(id, approve);
    if (result.ok) {
      addToast('success', `Tx #${id} ${approve ? 'Approved' : 'Rejected'}`, `Hash: ${result.hash?.slice(0, 18)}…`);
    } else {
      addToast('error', 'Validation Failed', result.msg);
    }
    return result;
  };

  const handleAddValidator = async (addr) => {
    const result = await addValidator(addr);
    if (result.ok) {
      addToast('success', 'Validator Added', addr);
    } else {
      addToast('error', 'Failed to Add Validator', result.msg);
    }
    return result;
  };

  const connected = !!account;

  return (
    <>
      <Navbar
        account={account}
        isAdmin={isAdmin}
        isValidator={isValidator}
        onConnect={connect}
        loading={loading}
      />

      <StatsBar stats={stats} connected={connected} />

      <div className="container-fluid px-4 py-4" style={{ maxWidth: '1400px', margin: '0 auto' }}>

        {!connected ? (
          /* ── Not Connected ─────────────────────────────────────────────── */
          <div className="row justify-content-center mt-5">
            <div className="col-md-6 col-lg-5">
              <div className="not-connected">
                <i className="bi bi-shield-exclamation" />
                <h3>Connect Your Wallet</h3>
                <p>
                  Connect a MetaMask wallet to interact with the
                  TransactionSecurity smart contract.
                </p>
                <button className="btn-tx-primary px-4" onClick={connect} disabled={loading}>
                  {loading
                    ? <><span className="tx-spinner" />Connecting…</>
                    : <><i className="bi bi-plug me-2" />Connect Wallet</>
                  }
                </button>
                <div className="mt-3" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Ensure MetaMask is installed and unlocked.
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ── Dashboard ────────────────────────────────────────────────── */
          <>
            {/* Top action row */}
            <div className="row g-3 mb-2">
              {/* Create Tx — always visible when connected */}
              <div className="col-lg-4 col-md-6">
                <div className="section-eyebrow">
                  <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.4rem' }} />
                  Submit
                </div>
                <CreateTransaction onSubmit={handleCreate} loading={txLoading} />
              </div>

              {/* Validate Tx — validators + admin */}
              {(isValidator || isAdmin) && (
                <div className="col-lg-4 col-md-6">
                  <div className="section-eyebrow">
                    <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.4rem' }} />
                    Review
                  </div>
                  <ValidateTransaction
                    txns={txns}
                    onValidate={handleValidate}
                    loading={txLoading}
                  />
                </div>
              )}

              {/* Admin panel — admin only */}
              {isAdmin && (
                <div className="col-lg-4 col-md-6">
                  <div className="section-eyebrow">
                    <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.4rem' }} />
                    Manage
                  </div>
                  <AdminPanel onAddValidator={handleAddValidator} loading={txLoading} />
                </div>
              )}
            </div>

            {/* Transaction table */}
            <div className="section-eyebrow mt-3">
              <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.4rem' }} />
              Ledger
            </div>
            <TransactionTable
              txns={txns}
              onRefresh={refresh}
              loading={txLoading}
            />
          </>
        )}
      </div>

      {/* Toast portal */}
      <ToastNotification toasts={toasts} onRemove={removeToast} />
    </>
  );
}
