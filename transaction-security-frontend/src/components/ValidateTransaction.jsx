import React, { useState } from 'react';

export default function ValidateTransaction({ txns, onValidate, loading }) {
  const [txId,  setTxId]  = useState('');
  const [error, setError] = useState('');

  const pendingTxns = txns.filter(t => t.status === 0);

  const handle = async (approve) => {
    setError('');
    const id = parseInt(txId);
    if (!txId || isNaN(id) || id < 1) {
      setError('Enter a valid Transaction ID.');
      return;
    }

    const result = await onValidate(id, approve);
    if (result.ok) {
      setTxId('');
    } else {
      setError(result.msg);
    }
  };

  return (
    <div className="tx-card warning">
      <div className="card-header-line">
        <h6 className="card-title">
          <i className="bi bi-person-check-fill amber" />
          Validate Transaction
        </h6>
        <span className="tx-chip" style={{ borderColor: '#f59e0b88', color: 'var(--amber)', background: 'var(--amber-dim)' }}>
          <i className="bi bi-shield-check" />
          Validator Only
        </span>
      </div>

      {/* Pending list */}
      {pendingTxns.length > 0 && (
        <div className="mb-3">
          <label className="tx-label">Pending Transactions</label>
          <div
            className="d-flex flex-wrap gap-2"
            style={{ maxHeight: '80px', overflowY: 'auto' }}
          >
            {pendingTxns.map(t => (
              <button
                key={t.id}
                className="btn-tx-ghost"
                style={{ fontSize: '0.7rem' }}
                onClick={() => setTxId(String(t.id))}
              >
                #{t.id} — {t.amountFmt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mb-3">
        <label className="tx-label">
          <i className="bi bi-hash me-1" style={{ color: 'var(--amber)' }} />
          Transaction ID
        </label>
        <input
          type="number"
          min="1"
          className="tx-input"
          placeholder="e.g. 3"
          value={txId}
          onChange={e => setTxId(e.target.value)}
        />
      </div>

      {error && (
        <div className="fraud-alert mb-2">
          <i className="bi bi-x-circle-fill" />
          {error}
        </div>
      )}

      <div className="d-flex gap-2">
        <button
          className="btn-tx-success flex-fill"
          onClick={() => handle(true)}
          disabled={loading}
        >
          {loading ? <span className="tx-spinner" /> : <i className="bi bi-check-lg me-1" />}
          Approve
        </button>
        <button
          className="btn-tx-danger flex-fill"
          onClick={() => handle(false)}
          disabled={loading}
        >
          {loading ? <span className="tx-spinner" /> : <i className="bi bi-x-lg me-1" />}
          Reject
        </button>
      </div>
    </div>
  );
}
