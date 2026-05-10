import { useState, useEffect } from 'react';
import { propertiesApi } from '../services/api';
import { StatusBadge, FiltersBar, EmptyState, Spinner } from '../components/shared';
import { filterData, validate, useToast } from '../utils/helpers';

export default function Properties() {
  const [properties, setProperties] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const toast = useToast();

  const INIT = {
    siteId: '', siteName: '', state: '', district: '', taluka: '', village: '',
    surveyNo: '', plotNo: '', totalArea: '', areaUnit: 'Sq.Ft', builtUpArea: '',
    propertyType: '', ownershipType: '', zone: '', areaType: '',
    towerType: '', towerHeight: '', latitude: '', longitude: '', feasibilityStatus: '',
  };
  const [formData, setFormData] = useState(INIT);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    propertiesApi.getAll().then(d => { setProperties(d); setFiltered(d); }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    setFiltered(filterData(properties, search, ['siteId', 'siteName', 'state', 'district', 'propertyType']));
  }, [search, properties]);

  const set = (f, v) => { setFormData(d => ({ ...d, [f]: v })); setErrors(e => { const n = { ...e }; delete n[f]; return n; }); };

  const submit = async () => {
    const errs = validate(formData, {
      siteId: { required: true, label: 'Site ID' },
      siteName: { required: true, label: 'Site Name' },
      state: { required: true, label: 'State' },
      totalArea: { required: true, label: 'Total Area' },
      propertyType: { required: true, label: 'Property Type' },
    });
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await propertiesApi.create(formData);
      toast.success('Property added successfully!');
      setShowForm(false); load();
    } catch { toast.error('Failed to add property.'); }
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
          <div className="page-title">Property Details</div>
          <div className="page-subtitle">All site properties with location and survey details</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setFormData(INIT); setErrors({}); setShowForm(true); }}>＋ Add Property</button>
      </div>

      <div className="card">
        <FiltersBar search={search} onSearch={setSearch} />

        {loading ? <Spinner /> : filtered.length === 0 ? <EmptyState icon="🏗️" title="No properties found" /> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Site ID</th>
                  <th>Site Name</th>
                  <th>State</th>
                  <th>District</th>
                  <th>Survey No.</th>
                  <th>Total Area</th>
                  <th>Property Type</th>
                  <th>Tower Type</th>
                  <th>Tower Height</th>
                  <th>Ownership</th>
                  <th>Feasibility</th>
                  <th>Coordinates</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, idx) => (
                  <tr key={p.id}>
                    <td style={{ color: '#94a3b8', fontSize: 12 }}>{idx + 1}</td>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12.5, color: '#1a6fc4', fontWeight: 600 }}>{p.siteId}</span></td>
                    <td style={{ fontWeight: 600 }}>{p.siteName}</td>
                    <td>{p.state}</td>
                    <td>{p.district}</td>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{p.surveyNo}</span></td>
                    <td>{p.totalArea} {p.areaUnit}</td>
                    <td><span className="badge badge-gray">{p.propertyType}</span></td>
                    <td>{p.towerType}</td>
                    <td>{p.towerHeight}</td>
                    <td>{p.ownershipType}</td>
                    <td>
                      <span className={`badge ${p.feasibilityStatus === 'Approved' ? 'badge-success' : 'badge-warning'}`}>
                        {p.feasibilityStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: 11.5, color: '#64748b' }}>
                      {p.latitude}, {p.longitude}
                    </td>
                    <td>
                      <button className="btn btn-sm btn-secondary" onClick={() => setViewItem(p)}>Details</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ padding: '12px 20px', borderTop: '1px solid #e2e8f0', fontSize: 12.5, color: '#64748b' }}>
          Showing {filtered.length} of {properties.length} properties
        </div>
      </div>

      {/* Add Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">🏗️ Add Property Details</div>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="section-heading">Site Identification</div>
              <div className="form-grid" style={{ marginBottom: 18 }}>
                <F name="siteId" label="Site ID" required />
                <F name="siteName" label="Site Name" required />
                <F name="areaType" label="Area Type" options={['Urban', 'Semi Urban', 'Rural', 'Highway']} />
                <F name="zone" label="Zone" options={['Residential', 'Commercial', 'Industrial', 'Agricultural', 'Mixed']} />
              </div>

              <div className="section-heading">Location & Revenue Records</div>
              <div className="form-grid" style={{ marginBottom: 18 }}>
                <F name="state" label="State" required options={['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Telangana', 'Gujarat']} />
                <F name="district" label="District" />
                <F name="taluka" label="Taluka" />
                <F name="village" label="Village / Area" />
                <F name="surveyNo" label="Survey / Khasra No." />
                <F name="plotNo" label="Plot No." />
              </div>

              <div className="section-heading">Area & Tower Details</div>
              <div className="form-grid" style={{ marginBottom: 18 }}>
                <F name="totalArea" label="Total Area" required type="number" />
                <F name="areaUnit" label="Area Unit" options={['Sq.Ft', 'Sq.Mt', 'Acres', 'Guntha']} />
                <F name="builtUpArea" label="Built-up Area" type="number" />
                <F name="propertyType" label="Property Type" required options={['Rooftop', 'Ground', 'Terrace', 'Pole Base', 'IBS Room', 'Water Tank Top']} />
                <F name="ownershipType" label="Ownership Type" options={['Private', 'Government', 'Trust', 'Co-operative Society']} />
                <F name="towerType" label="Tower Type" options={['GBT', 'RTT', 'Pole', 'IBS', 'Street Furniture']} />
                <F name="towerHeight" label="Tower Height (e.g. 30m)" />
                <F name="feasibilityStatus" label="Feasibility Status" options={['Feasible', 'Conditionally Feasible', 'Not Feasible', 'Under Study']} />
              </div>

              <div className="section-heading">GPS Coordinates</div>
              <div className="form-grid">
                <F name="latitude" label="Latitude" />
                <F name="longitude" label="Longitude" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-gray" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit} disabled={submitting}>
                {submitting ? '⏳ Saving...' : '✅ Save Property'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Detail Modal */}
      {viewItem && (
        <div className="modal-overlay" onClick={() => setViewItem(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">🏗️ {viewItem.siteName}</div>
              <button className="modal-close" onClick={() => setViewItem(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                {Object.entries({
                  'Site ID': viewItem.siteId, 'Site Name': viewItem.siteName,
                  'State': viewItem.state, 'District': viewItem.district,
                  'Taluka': viewItem.taluka, 'Village': viewItem.village,
                  'Survey No.': viewItem.surveyNo, 'Plot No.': viewItem.plotNo,
                  'Total Area': `${viewItem.totalArea} ${viewItem.areaUnit}`,
                  'Built-up Area': `${viewItem.builtUpArea} ${viewItem.areaUnit}`,
                  'Property Type': viewItem.propertyType, 'Ownership': viewItem.ownershipType,
                  'Zone': viewItem.zone, 'Area Type': viewItem.areaType,
                  'Tower Type': viewItem.towerType, 'Tower Height': viewItem.towerHeight,
                  'Feasibility': viewItem.feasibilityStatus,
                  'GPS': `${viewItem.latitude}, ${viewItem.longitude}`,
                }).map(([k, v]) => (
                  <div key={k} className="detail-item">
                    <span className="detail-label">{k}</span>
                    <span className="detail-value">{v || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-gray" onClick={() => setViewItem(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
