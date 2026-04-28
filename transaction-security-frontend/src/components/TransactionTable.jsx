import React, { useState } from 'react';
import { shortAddr } from '../hooks/useContract';

const STATUS_CLASS = {
  0: 'status-pending',
  1: 'status-approved',
  2: 'status-rejected',
  3: 'status-flagged',
};

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected', 'Flagged'];
const FILTER_STATUS = { All: -1, Pending: 0, Approved: 1, Rejected: 2, Flagged: 3 };

export default function TransactionTable({ txns, onRefresh, loading }) {
  const [filter,  setFilter]  = useState('All');
  const [search,  setSearch]  = useState('');
  const [copied,  setCopied]  = useState(null);

  const copyAddr = (addr) => {
    navigator.clipboard.writeText(addr);
    setCopied(addr);
    setTimeout(() => setCopied(null), 1500);
  };

  const filtered = txns
    .filter(t => {
      if (FILTER_STATUS[filter] !== -1 && t.status !== FILTER_STATUS[filter]) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          String(t.id).includes(q) ||
          t.sender.toLowerCase().includes(q) ||
          t.receiver.toLowerCase().includes(q)
        );
      }
      return true;
    });

  return (
    <div className="tx-card mt-4">
      {/* Header */}
      <div className="card-header-line">
        <h6 className="card-title">
          <i className="bi bi-table" />
          Transaction Ledger
          <span className="tx-chip ms-2" style={{ fontSize: '0.6rem' }}>
            {txns.length} total
          </span>
        </h6>
        <button className="btn-tx-ghost" onClick={onRefresh} disabled={loading}>
          <i className={`bi bi-arrow-clockwise me-1 ${loading ? 'spin-icon' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters + Search */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div className="d-flex gap-1 flex-wrap">
          {FILTERS.map(f => (
            <button
              key={f}
              className={`btn-tx-ghost ${filter === f ? 'active-filter' : ''}`}
              style={filter === f ? {
                borderColor: 'var(--border-accent)',
                color: 'var(--cyan)',
                background: 'var(--cyan-dim)',
              } : {}}
              onClick={() => setFilter(f)}
            >
              {f}
              {f !== 'All' && (
                <span style={{ marginLeft: '4px', opacity: 0.7 }}>
                  ({txns.filter(t => t.status === FILTER_STATUS[f]).length})
                </span>
              )}
            </button>
          ))}
        </div>

        <input
          className="tx-input"
          style={{ maxWidth: '220px' }}
          placeholder="Search by ID or address…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="tx-table-wrapper">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <i className="bi bi-inbox" />
            <p>No transactions found.</p>
          </div>
        ) : (
          <table className="tx-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Sender</th>
                <th>Receiver</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Fraud</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} className={t.isFraud ? 'fraud-row' : ''}>
                  <td>
                    <span className="tx-id">#{t.id}</span>
                  </td>
                  <td>
                    <div className="address-cell d-flex align-items-center gap-1">
                      {shortAddr(t.sender)}
                      <button
                        onClick={() => copyAddr(t.sender)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: 'var(--text-muted)' }}
                        title="Copy address"
                      >
                        <i className={`bi ${copied === t.sender ? 'bi-check' : 'bi-copy'}`}
                          style={{ fontSize: '0.7rem', color: copied === t.sender ? 'var(--green)' : undefined }} />
                      </button>
                    </div>
                  </td>
                  <td>
                    <div className="address-cell d-flex align-items-center gap-1">
                      {shortAddr(t.receiver)}
                      <button
                        onClick={() => copyAddr(t.receiver)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: 'var(--text-muted)' }}
                        title="Copy address"
                      >
                        <i className={`bi ${copied === t.receiver ? 'bi-check' : 'bi-copy'}`}
                          style={{ fontSize: '0.7rem', color: copied === t.receiver ? 'var(--green)' : undefined }} />
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className={`amount-cell ${parseFloat(t.amountFmt) > 10 ? 'high' : ''}`}>
                      {t.amountFmt}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${STATUS_CLASS[t.status]}`}>
                      {t.statusLabel}
                    </span>
                  </td>
                  <td>
                    {t.isFraud
                      ? <span className="fraud-badge"><i className="bi bi-bug-fill me-1" />Flagged</span>
                      : <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>—</span>
                    }
                  </td>
                  <td>
                    <span className="timestamp-cell">{t.timeFmt}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
