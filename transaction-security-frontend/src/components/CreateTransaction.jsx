import React, { useState } from 'react';
import { ethers } from 'ethers';

export default function CreateTransaction({ onSubmit, loading }) {
  const [receiver, setReceiver] = useState('');
  const [amount,   setAmount]   = useState('');
  const [error,    setError]    = useState('');

  const highAmount = parseFloat(amount) > 10;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!ethers.isAddress(receiver)) {
      setError('Invalid Ethereum address.');
      return;
    }
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      setError('Enter a valid ETH amount.');
      return;
    }

    const result = await onSubmit(receiver, amount);
    if (result.ok) {
      setReceiver('');
      setAmount('');
    } else {
      setError(result.msg);
    }
  };

  return (
    <div className="tx-card">
      <div className="card-header-line">
        <h6 className="card-title">
          <i className="bi bi-send-fill" />
          New Transaction
        </h6>
        <span className="tx-chip">
          <i className="bi bi-lightning-charge-fill" />
          User Action
        </span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="tx-label">
            <i className="bi bi-person-fill me-1" style={{ color: 'var(--cyan)' }} />
            Receiver Address
          </label>
          <input
            type="text"
            className="tx-input"
            placeholder="0x..."
            value={receiver}
            onChange={e => setReceiver(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="tx-label">
            <i className="bi bi-currency-exchange me-1" style={{ color: 'var(--cyan)' }} />
            Amount (ETH)
          </label>
          <input
            type="number"
            step="0.0001"
            min="0"
            className="tx-input"
            placeholder="0.0000"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
        </div>

        {/* Fraud warning preview */}
        {highAmount && (
          <div className="fraud-alert">
            <i className="bi bi-exclamation-triangle-fill" />
            <div>
              <strong>Fraud Detection Warning</strong>
              <div style={{ fontSize: '0.72rem', marginTop: '2px', opacity: 0.85 }}>
                Amounts above 10 ETH are automatically flagged by the contract.
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="fraud-alert mt-2">
            <i className="bi bi-x-circle-fill" />
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn-tx-primary mt-3 w-100"
          disabled={loading}
        >
          {loading ? (
            <><span className="tx-spinner" />Broadcasting…</>
          ) : (
            <><i className="bi bi-send me-2" />Submit Transaction</>
          )}
        </button>
      </form>
    </div>
  );
}
