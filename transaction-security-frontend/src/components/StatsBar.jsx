import React from 'react';

export default function StatsBar({ stats, connected }) {
  const items = [
    { label: 'Total Transactions', value: stats.total,    cls: '',      icon: 'bi-activity' },
    { label: 'Pending',            value: stats.pending,  cls: 'amber', icon: 'bi-clock' },
    { label: 'Approved',           value: stats.approved, cls: 'green', icon: 'bi-check-circle' },
    { label: 'Rejected',           value: stats.rejected, cls: 'red',   icon: 'bi-x-circle' },
    { label: 'Fraud Flagged',      value: stats.flagged,  cls: 'red',   icon: 'bi-exclamation-triangle' },
  ];

  return (
    <div className="stats-bar">
      <div className="container-fluid px-4">
        <div className="d-flex align-items-center flex-wrap">
          {items.map((item, i) => (
            <div className="stat-item" key={i}>
              <i className={`bi ${item.icon}`} style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }} />
              <div>
                <div className="stat-label">{item.label}</div>
                <div className={`stat-value ${item.cls}`}>
                  {connected ? item.value : '—'}
                </div>
              </div>
              {i === 0 && connected && <div className="stat-dot ms-2" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
