import React, { useState } from 'react';
import { ethers } from 'ethers';

export default function AdminPanel({ onAddValidator, loading }) {
  const [addr,  setAddr]  = useState('');
  const [error, setError] = useState('');

  const handle = async (e) => {
    e.preventDefault();
    setError('');
    if (!ethers.isAddress(addr)) {
      setError('Invalid Ethereum address.');
      return;
    }
    const result = await onAddValidator(addr);
    if (result.ok) {
      setAddr('');
    } else {
      setError(result.msg);
    }
  };

  return (
    <div className="tx-card success">
      <div className="card-header-line">
        <h6 className="card-title">
          <i className="bi bi-star-fill" style={{ color: 'var(--green)' }} />
          Admin Panel
        </h6>
        <span className="tx-chip" style={{ borderColor: '#22c55e88', color: 'var(--green)', background: 'var(--green-dim)' }}>
          <i className="bi bi-lock-fill" />
          Admin Only
        </span>
      </div>

      <form onSubmit={handle}>
        <div className="mb-3">
          <label className="tx-label">
            <i className="bi bi-person-plus-fill me-1" style={{ color: 'var(--green)' }} />
            Add Validator Address
          </label>
          <input
            type="text"
            className="tx-input"
            placeholder="0x..."
            value={addr}
            onChange={e => setAddr(e.target.value)}
            required
          />
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            Grant this address permission to approve or reject transactions.
          </div>
        </div>

        {error && (
          <div className="fraud-alert mb-2">
            <i className="bi bi-x-circle-fill" />
            {error}
          </div>
        )}

        <button type="submit" className="btn-tx-primary w-100" disabled={loading}
          style={{ background: 'linear-gradient(135deg, var(--green), #16a34a)', color: '#fff' }}>
          {loading
            ? <><span className="tx-spinner" />Processing…</>
            : <><i className="bi bi-person-plus me-2" />Grant Validator Role</>
          }
        </button>
      </form>
    </div>
  );
}
