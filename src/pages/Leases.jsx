import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { leasesApi } from '../services/api';
import { StatusBadge, FiltersBar, EmptyState, Spinner } from '../components/shared';
import { formatDate, formatINR, filterData, validate, useToast, daysUntil } from '../utils/helpers';

export default function Leases() {
  const [leases, setLeases] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const toast = useToast();
  const navigate = useNavigate();

  const INIT = {
    siteId: '', siteName: '', landlordName: '', leaseStartDate: '',
    leaseEndDate: '', rentAmount: '', rentFrequency: 'Monthly',
    escalation: '', securityDeposit: '', advanceRent: '', remarks: '',
  };
  const [formData, setFormData] = useState(INIT);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    leasesApi.getAll().then(d => { setLeases(d); setFiltered(d); }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let data = filterData(leases, search, ['siteName', 'leaseNo', 'landlordName', 'siteId']);
    if (statusFilter) data = data.filter(l => l.status === statusFilter);
    if (activeTab === 'expiring') data = data.filter(l => l.status === 'Renewal Due' || l.status === 'Expired');
    setFiltered(data);
  }, [search, statusFilter, leases, activeTab]);

  const set = (f, v) => { setFormData(d => ({ ...d, [f]: v })); setErrors(e => { const n = { ...e }; delete n[f]; return n; }); };

  const submit = async () => {
    const errs = validate(formData, {
      siteId: { required: true, label: 'Site ID' },
      siteName: { required: true, label: 'Site Name' },
      landlordName: { required: true, label: 'Landlord Name' },
      leaseStartDate: { required: true, label: 'Lease Start Date' },
      leaseEndDate: { required: true, label: 'Lease End Date' },
      rentAmount: { required: true, label: 'Rent Amount' },
    });
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await leasesApi.create({ ...formData, rentAmount: Number(formData.rentAmount) });
      toast.success('Lease created successfully!');
      setShowForm(false); load();
    } catch { toast.error('Failed to create lease.'); }
    finally { setSubmitting(false); }
  };

  const F = ({ label, name, required, type = 'text', options }) => (
    <div className="form-group">
      <label>{label}{required && <span className="required">*</span>}</label>
      {options ? (
        <select value={formData[name] || ''} onChange={e => set(name, e.target.value)} className={errors[name] ? 'error' : ''}>
          <option value="">Select {label}</option>
          {options.map(o => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={formData[name] || ''} onChange={e => set(name, e.target.value)} className={errors[name] ? 'error' : ''} placeholder={`Enter ${label}`} />
      )}
      {errors[name] && <span className="field-error">⚠ {errors[name]}</span>}
    </div>
  );

  return (
    <div>
      <div className="page-title-area">
        <div>
          <div className="page-title">Lease Management</div>
          <div className="page-subtitle">Manage all site lease agreements and renewals</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setFormData(INIT); setErrors({}); setShowForm(true); }}>＋ New Lease</button>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { label: 'Total Leases', value: leases.length, cls: 'blue', icon: '📄' },
          { label: 'Active', value: leases.filter(l => l.status === 'Active').length, cls: 'green', icon: '✅' },
          { label: 'Renewal Due', value: leases.filter(l => l.status === 'Renewal Due').length, cls: 'yellow', icon: '🔔' },
          { label: 'Expired', value: leases.filter(l => l.status === 'Expired').length, cls: 'red', icon: '❌' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        {/* Tabs */}
        <div className="tabs" style={{ padding: '0 20px' }}>
          <button className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All Leases</button>
          <button className={`tab-btn ${activeTab === 'expiring' ? 'active' : ''}`} onClick={() => setActiveTab('expiring')}>⚠ Expiring / Expired</button>
        </div>

        <FiltersBar
          search={search}
          onSearch={setSearch}
          filters={[
            { placeholder: 'All Statuses', value: statusFilter, onChange: setStatusFilter, options: [
              { value: 'Active', label: 'Active' },
              { value: 'Expired', label: 'Expired' },
              { value: 'Renewal Due', label: 'Renewal Due' },
            ]}
          ]}
        />

        {loading ? <Spinner /> : filtered.length === 0 ? <EmptyState icon="📄" title="No leases found" /> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Lease No.</th>
                  <th>Site ID</th>
                  <th>Site Name</th>
                  <th>Landlord</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Rent / Month</th>
                  <th>Escalation</th>
                  <th>Status</th>
                  <th>Next Renewal</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l, idx) => {
                  const days = daysUntil(l.nextRenewalDate);
                  return (
                    <tr key={l.id}>
                      <td style={{ color: '#94a3b8', fontSize: 12 }}>{idx + 1}</td>
                      <td><strong>{l.leaseNo}</strong></td>
                      <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{l.siteId}</span></td>
                      <td style={{ fontWeight: 600 }}>{l.siteName}</td>
                      <td>{l.landlordName}</td>
                      <td>{formatDate(l.leaseStartDate)}</td>
                      <td>{formatDate(l.leaseEndDate)}</td>
                      <td style={{ fontWeight: 700, color: '#1a6fc4' }}>{formatINR(l.rentAmount)}</td>
                      <td>{l.escalation}</td>
                      <td><StatusBadge status={l.status} /></td>
                      <td>
                        <div>{formatDate(l.nextRenewalDate)}</div>
                        {days !== null && (
                          <div style={{ fontSize: 11, color: days < 0 ? '#dc2626' : days < 60 ? '#d97706' : '#059669', fontWeight: 600, marginTop: 2 }}>
                            {days < 0 ? `${Math.abs(days)} days overdue` : `in ${days} days`}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button className="btn btn-sm btn-secondary">View</button>
                          {l.status === 'Renewal Due' && <button className="btn btn-sm btn-success" onClick={() => toast.success('Renewal initiated!')}>Renew</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ padding: '12px 20px', borderTop: '1px solid #e2e8f0', fontSize: 12.5, color: '#64748b' }}>
          Showing {filtered.length} of {leases.length} leases
        </div>
      </div>

      {/* New Lease Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">📄 Create New Lease</div>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="section-heading" style={{ marginBottom: 14 }}>Site & Landlord</div>
              <div className="form-grid" style={{ marginBottom: 18 }}>
                <F name="siteId" label="Site ID" required />
                <F name="siteName" label="Site Name" required />
                <F name="landlordName" label="Landlord Name" required />
              </div>

              <div className="section-heading" style={{ marginBottom: 14 }}>Lease Terms</div>
              <div className="form-grid">
                <F name="leaseStartDate" label="Lease Start Date" required type="date" />
                <F name="leaseEndDate" label="Lease End Date" required type="date" />
                <F name="rentAmount" label="Monthly Rent (₹)" required type="number" />
                <F name="rentFrequency" label="Payment Frequency" options={['Monthly', 'Quarterly', 'Half Yearly', 'Annually']} />
                <F name="escalation" label="Escalation Clause" />
                <F name="securityDeposit" label="Security Deposit (₹)" type="number" />
                <F name="advanceRent" label="Advance Rent (Months)" type="number" />
                <div className="form-group full-width">
                  <label>Remarks</label>
                  <textarea value={formData.remarks} onChange={e => set('remarks', e.target.value)} placeholder="Special terms or conditions..." />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-gray" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit} disabled={submitting}>
                {submitting ? '⏳ Creating...' : '✅ Create Lease'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
