import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { landlordsApi } from '../services/api';
import { StatusBadge, FiltersBar, EmptyState, Spinner } from '../components/shared';
import { filterData, validate, useToast } from '../utils/helpers';

export default function Landlords() {
  const [landlords, setLandlords] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const toast = useToast();

  const INIT = { name: '', contactNo: '', email: '', panNo: '', aadharNo: '', address: '', bankName: '', accountNo: '', ifscCode: '' };
  const [formData, setFormData] = useState(INIT);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    landlordsApi.getAll().then(data => { setLandlords(data); setFiltered(data); }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    setFiltered(filterData(landlords, search, ['name', 'contactNo', 'email', 'panNo', 'status']));
  }, [search, landlords]);

  const openNew = () => { setEditItem(null); setFormData(INIT); setErrors({}); setShowForm(true); };
  const openEdit = (ll) => { setEditItem(ll); setFormData({ ...ll }); setErrors({}); setShowForm(true); };
  const set = (f, v) => { setFormData(d => ({ ...d, [f]: v })); setErrors(e => { const n = { ...e }; delete n[f]; return n; }); };

  const submit = async () => {
    const errs = validate(formData, {
      name: { required: true, label: 'Landlord Name' },
      contactNo: { required: true, phone: true, label: 'Contact No.' },
      email: { required: false, email: true, label: 'Email' },
    });
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      if (editItem) { await landlordsApi.update(editItem.id, formData); toast.success('Landlord updated!'); }
      else { await landlordsApi.create(formData); toast.success('Landlord added!'); }
      setShowForm(false); load();
    } catch { toast.error('Failed to save. Try again.'); }
    finally { setSubmitting(false); }
  };

  const F = ({ label, name, required, type = 'text' }) => (
    <div className="form-group">
      <label>{label}{required && <span className="required">*</span>}</label>
      <input type={type} value={formData[name] || ''} onChange={e => set(name, e.target.value)} className={errors[name] ? 'error' : ''} placeholder={`Enter ${label}`} />
      {errors[name] && <span className="field-error">⚠ {errors[name]}</span>}
    </div>
  );

  return (
    <div>
      <div className="page-title-area">
        <div>
          <div className="page-title">Landlord Management</div>
          <div className="page-subtitle">Manage all land owners and their details</div>
        </div>
        <button className="btn btn-primary" onClick={openNew}>＋ Add Landlord</button>
      </div>

      <div className="card">
        <FiltersBar search={search} onSearch={setSearch} />

        {loading ? <Spinner /> : filtered.length === 0 ? <EmptyState icon="👤" title="No landlords found" /> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Landlord Name</th>
                  <th>Contact No.</th>
                  <th>Email</th>
                  <th>PAN No.</th>
                  <th>Bank Name</th>
                  <th>IFSC Code</th>
                  <th>Linked Sites</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((ll, idx) => (
                  <tr key={ll.id}>
                    <td style={{ color: '#94a3b8', fontSize: 12 }}>{idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{ll.name}</div>
                      <div style={{ fontSize: 11.5, color: '#94a3b8' }}>{ll.id}</div>
                    </td>
                    <td>{ll.contactNo}</td>
                    <td style={{ fontSize: 12.5 }}>{ll.email}</td>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12.5 }}>{ll.panNo}</span></td>
                    <td>{ll.bankName}</td>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{ll.ifscCode}</span></td>
                    <td>
                      <span className="badge badge-info">{ll.linkedSites}</span>
                    </td>
                    <td><StatusBadge status={ll.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => openEdit(ll)}>Edit</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ padding: '12px 20px', borderTop: '1px solid #e2e8f0', fontSize: 12.5, color: '#64748b' }}>
          Showing {filtered.length} of {landlords.length} landlords
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editItem ? '✏️ Edit Landlord' : '➕ Add New Landlord'}</div>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="section-heading">Personal / Entity Details</div>
              <div className="form-grid" style={{ marginBottom: 18 }}>
                <F name="name" label="Full Name / Entity Name" required />
                <F name="contactNo" label="Contact No." required type="tel" />
                <F name="email" label="Email Address" type="email" />
                <F name="panNo" label="PAN No." />
                <F name="aadharNo" label="Aadhaar No." />
                <div className="form-group full-width">
                  <label>Address</label>
                  <input type="text" value={formData.address || ''} onChange={e => set('address', e.target.value)} placeholder="Full postal address" />
                </div>
              </div>

              <div className="section-heading">Bank Details</div>
              <div className="form-grid">
                <F name="bankName" label="Bank Name" />
                <F name="accountNo" label="Account No." />
                <F name="ifscCode" label="IFSC Code" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-gray" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit} disabled={submitting}>
                {submitting ? '⏳ Saving...' : editItem ? '✅ Update' : '✅ Add Landlord'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
