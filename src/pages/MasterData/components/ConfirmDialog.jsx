import React from 'react';
import { X } from 'lucide-react';

export default function ConfirmDialog({ isOpen, onClose, title, message, onConfirm, type = 'confirm' }) {
  if (!isOpen) return null;

  return (
    <div className="md-modal-overlay">
      <div className="md-modal" style={{ width: '400px' }}>
        <div className="md-modal-header">
          <div className="md-modal-title">{title}</div>
          <button className="md-modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="md-modal-body" style={{ minHeight: '80px', display: 'flex', alignItems: 'center' }}>
          {message}
        </div>
        <div className={`md-modal-footer ${type === 'info' ? 'md-modal-footer-right' : ''}`} style={{ justifyContent: 'flex-end' }}>
          {type === 'info' ? (
            <button className="md-btn-blue-action" onClick={onClose}>OK</button>
          ) : (
            <>
              <button className="md-btn-blue-action" onClick={onConfirm}>OK</button>
              <button className="md-btn-blue-action" onClick={onClose}>Cancel</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
