import React from 'react';
import { shortAddr } from '../hooks/useContract';

export default function Navbar({ account, isAdmin, isValidator, onConnect, loading }) {
  const connected = !!account;

  return (
    <nav className="tx-navbar">
      <div className="container-fluid px-4">
        <div className="d-flex align-items-center justify-content-between">

          {/* Brand */}
          <a href="#" className="brand-logo">
            <div className="brand-icon">
              <i className="bi bi-shield-lock-fill" />
            </div>
            <div>
              <div className="brand-text">Tx<span>Secure</span></div>
              <div className="brand-sub">Transaction Security Protocol</div>
            </div>
          </a>

          {/* Right side */}
          <div className="d-flex align-items-center gap-3">

            {/* Role badges */}
            {connected && isAdmin && (
              <span className="status-badge status-approved">
                <i className="bi bi-star-fill me-1" style={{ fontSize: '0.55rem' }} />
                Admin
              </span>
            )}
            {connected && isValidator && !isAdmin && (
              <span className="status-badge status-pending">
                <i className="bi bi-person-check-fill me-1" style={{ fontSize: '0.55rem' }} />
                Validator
              </span>
            )}

            {/* Address pill */}
            {connected && (
              <div className="wallet-address d-none d-sm-block">
                <i className="bi bi-wallet2 me-1" style={{ color: 'var(--cyan)' }} />
                {shortAddr(account)}
              </div>
            )}

            {/* Connect button */}
            <button
              className={`connect-btn ${connected ? 'connected' : ''}`}
              onClick={onConnect}
              disabled={loading || connected}
            >
              {loading ? (
                <><span className="tx-spinner" />Connecting</>
              ) : connected ? (
                <><i className="bi bi-circle-fill me-1" style={{ fontSize: '0.5rem' }} />Connected</>
              ) : (
                <><i className="bi bi-plug me-1" />Connect Wallet</>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
