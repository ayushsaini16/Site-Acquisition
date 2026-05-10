import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function FormModal({ isOpen, onClose, title, fields, initialData, onSave }) {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData(initialData);
      } else {
        const emptyData = {};
        fields.forEach(f => emptyData[f.name] = '');
        setFormData(emptyData);
      }
    }
  }, [isOpen, initialData, fields]);

  if (!isOpen) return null;

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="md-modal-overlay">
      <div className="md-modal">
        <div className="md-modal-header">
          <div className="md-modal-title">{title}</div>
          <button className="md-modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="md-modal-body">
            {initialData && initialData.id && (
              <div className="md-form-row">
                <label className="md-form-label">Id</label>
                <input type="text" className="md-form-input" value={initialData.id} readOnly />
              </div>
            )}
            {fields.map(field => (
              <div key={field.name} className="md-form-row">
                <label className="md-form-label">{field.label}</label>
                {field.type === 'select' ? (
                  <select 
                    className="md-form-input" 
                    value={formData[field.name] || ''} 
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    required={field.required !== false}
                  >
                    <option value="">Select {field.label}</option>
                    {field.options?.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                ) : (
                  <input 
                    type={field.type || 'text'}
                    className="md-form-input"
                    value={formData[field.name] || ''}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    required={field.required !== false}
                    readOnly={field.readOnly}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="md-modal-footer">
            <button type="submit" className="md-btn-save">Save</button>
            <button type="button" className="md-btn-cancel" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
