import { useState, useEffect } from 'react';

// ─── Generic reusable Badge ───────────────────────────────────────────────────
export function Badge({ children, className = '' }) {
  return <span className={`badge ${className}`}>{children}</span>;
}

// ─── Status Badge with auto-class mapping ─────────────────────────────────────
import { getStatusBadgeClass } from '../utils/helpers';
export function StatusBadge({ status }) {
  return <span className={`badge ${getStatusBadgeClass(status)}`}>{status}</span>;
}

// ─── Loading Spinner ─────────────────────────────────────────────────────────
export function Spinner({ size = 20 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
      <div style={{
        width: size, height: size,
        border: '3px solid #e2e8f0',
        borderTopColor: '#1a6fc4',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite'
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title = 'No data found', text = 'Try adjusting your filters or adding new records.' }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <div className="empty-state-title">{title}</div>
      <div className="empty-state-text">{text}</div>
    </div>
  );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────
export function ConfirmModal({ title, message, onConfirm, onCancel, danger = false }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: 14, color: '#475569' }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-gray" onClick={onCancel}>Cancel</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>Confirm</button>
        </div>
      </div>
    </div>
  );
}

// ─── Step Wizard ─────────────────────────────────────────────────────────────
export function StepWizard({ steps, currentStep }) {
  return (
    <div className="step-wizard">
      {steps.map((step, i) => {
        const state = i + 1 < currentStep ? 'done' : i + 1 === currentStep ? 'active' : '';
        return (
          <div key={i} className={`step-item ${state}`}>
            <div className="step-circle">
              {i + 1 < currentStep ? '✓' : i + 1}
            </div>
            <span className="step-label">{step}</span>
            {i < steps.length - 1 && <div className="step-connector" />}
          </div>
        );
      })}
    </div>
  );
}

// ─── Search + Filter Bar ──────────────────────────────────────────────────────
export function FiltersBar({ search, onSearch, filters = [], children }) {
  return (
    <div className="filters-bar">
      <div className="search-box">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={e => onSearch(e.target.value)}
        />
      </div>
      {filters.map((f, i) => (
        <select key={i} className="filter-select" value={f.value} onChange={e => f.onChange(e.target.value)}>
          <option value="">{f.placeholder}</option>
          {f.options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ))}
      {children}
    </div>
  );
}

// ─── Stats Card ───────────────────────────────────────────────────────────────
export function StatCard({ icon, label, value, change, colorClass = 'blue', onClick }) {
  return (
    <div className="stat-card" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className={`stat-icon ${colorClass}`}>{icon}</div>
      <div className="stat-info">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {change && <div className={`stat-change ${change.startsWith('+') ? 'up' : 'down'}`}>{change} vs last month</div>}
      </div>
    </div>
  );
}

// ─── Hook: useFetch ───────────────────────────────────────────────────────────
export function useFetch(apiFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetch = () => {
    setLoading(true);
    apiFn()
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  };

  useEffect(() => { refetch(); }, deps);

  return { data, loading, error, refetch };
}
