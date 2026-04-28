import React, { useEffect } from 'react';

const ICONS = {
  success: 'bi-check-circle-fill',
  error:   'bi-x-circle-fill',
  warning: 'bi-exclamation-triangle-fill',
  info:    'bi-info-circle-fill',
};

function Toast({ id, type = 'info', title, message, onRemove }) {
  useEffect(() => {
    const t = setTimeout(() => onRemove(id), 4500);
    return () => clearTimeout(t);
  }, [id, onRemove]);

  return (
    <div className={`tx-toast ${type}`}>
      <i className={`bi ${ICONS[type]} toast-icon ${type}`} />
      <div>
        <div className="toast-title">{title}</div>
        {message && <div className="toast-msg">{message}</div>}
      </div>
    </div>
  );
}

export default function ToastNotification({ toasts, onRemove }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <Toast key={t.id} {...t} onRemove={onRemove} />
      ))}
    </div>
  );
}
