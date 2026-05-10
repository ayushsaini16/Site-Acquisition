import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { storage } from '../utils/storage';
import toast from 'react-hot-toast';
import { ChevronDown, Search, Filter, X, ArrowLeft, Info } from 'lucide-react';
import '../all-tasks.css';

const chartData = [
  { name: 'In Progress', value: 790, color: '#1a365d' },
  { name: 'Completed', value: 196, color: '#b4864c' },
  { name: 'Cancelled', value: 312, color: '#0d7a75' },
];

const RAW_COLUMNS = [
  { id: 'reqId', label: 'Request ID', width: 140, frozen: true },
  { id: 'siteId', label: 'Site ID', width: 120, frozen: true },
  { id: 'process', label: 'Process Name', width: 160, frozen: true },
  { id: 'taskName', label: 'Task Name', width: 220, frozen: false },
  { id: 'taskStatus', label: 'Task Status', width: 130, frozen: false },
  { id: 'slaStatus', label: 'SLA Status', width: 130, frozen: false },
  { id: 'sla', label: 'SLA', width: 110, frozen: false },
];

const PROCESS_OPTIONS = [
  { id: 'saq', icon: '🔧', title: 'Site Acquisition', desc: 'Site Acquisition process enable user to find and acquire suitable candidate for BTS site.' }
];

export default function Requests() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState('menu');
  const [requests, setRequests] = useState([]);
  const [successPopup, setSuccessPopup] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const masters = storage.getMasters();
  const navigate = useNavigate();

  // Form State - matching prompt fields + screenshot sequence
  const [formData, setFormData] = useState({
    region: '', district: '', city: '', geoType: '', 
    latitude: '', longitude: '', radius: '', projectName: '',
    customerSiteId: '', requestingCustomer: '', iProjectId: '',
    requestType: 'BTS', version: '1.0'
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setRequests(storage.getRequests());
  }, []);

  const filteredRequests = useMemo(() => {
    return requests.filter(r => 
      r.reqId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.siteId.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [requests, searchTerm]);

  const validate = () => {
    const newErrors = {};
    const mandatory = ['region', 'district', 'city', 'geoType', 'latitude', 'longitude', 'radius', 'projectName', 'customerSiteId', 'requestingCustomer', 'iProjectId'];
    mandatory.forEach(field => {
       if (!formData[field]) newErrors[field] = 'Required';
    });

    // Latitude validation: -90 to +90, max 5 decimals
    const lat = parseFloat(formData.latitude);
    if (isNaN(lat) || lat < -90 || lat > 90) newErrors.latitude = 'Invalid Range';
    if (formData.latitude && formData.latitude.includes('.') && formData.latitude.split('.')[1].length > 5) newErrors.latitude = 'Max 5 decimals';

    // Longitude validation: -180 to +180, max 5 decimals
    const lng = parseFloat(formData.longitude);
    if (isNaN(lng) || lng < -180 || lng > 180) newErrors.longitude = 'Invalid Range';
    if (formData.longitude && formData.longitude.includes('.') && formData.longitude.split('.')[1].length > 5) newErrors.longitude = 'Max 5 decimals';

    // Radius validation: max 3 digits and 2 decimals (e.g. 999.99)
    if (formData.radius) {
      const radiusParts = formData.radius.split('.');
      if (isNaN(formData.radius) || radiusParts[0].length > 3 || (radiusParts[1] && radiusParts[1].length > 2)) {
         newErrors.radius = 'Invalid Format (XXX.XX)';
      }
    }

    // String length limits (20 chars)
    if (formData.projectName && formData.projectName.length > 20) newErrors.projectName = 'Max 20 chars';
    if (formData.customerSiteId && formData.customerSiteId.length > 20) newErrors.customerSiteId = 'Max 20 chars';
    if (formData.iProjectId && formData.iProjectId.length > 20) newErrors.iProjectId = 'Max 20 chars';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFieldChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const resetForm = () => {
    setFormData({
      region: '', district: '', city: '', geoType: '', 
      latitude: '', longitude: '', radius: '', projectName: '',
      customerSiteId: '', requestingCustomer: '', iProjectId: '',
      requestType: 'BTS', version: '1.0'
    });
    setErrors({});
  };

  const handleInitiate = () => {
    if (validate()) {
      const newId = storage.getNextRequestId();
      const newRequest = {
        ...formData,
        reqId: newId,
        siteId: (Math.floor(Math.random() * 900000) + 8000000).toString(),
        taskName: 'Review and Validate Scope/Search Ring',
        taskStatus: 'Assigned',
        slaStatus: 'On Time',
        sla: '2 Day(s)',
        process: 'BTS',
        createdAt: new Date().toISOString()
      };
      storage.saveRequest(newRequest);
      setRequests(storage.getRequests());
      setSuccessPopup({ id: newId, siteId: newRequest.siteId });
      setDrawerOpen(false);
      resetForm();
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 20 }}>
          {['Overview', 'All tasks', 'Field Tracking'].map(tab => (
            <div 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              style={{
                fontSize: 14, fontWeight: 600, padding: '10px 0', cursor: 'pointer',
                color: activeTab === tab ? '#1a365d' : '#94a3b8',
                borderBottom: activeTab === tab ? '3px solid #1a365d' : '3px solid transparent'
              }}
            >
              {tab}
            </div>
          ))}
        </div>
        <button className="btn-primary" onClick={() => { setDrawerOpen(true); setDrawerView('menu'); }} style={{ background: '#375982', display: 'flex', alignItems: 'center', gap: 10 }}>
           <span style={{ fontSize: 18 }}>+</span> Create Request
        </button>
      </div>

      {activeTab === 'Overview' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
            {/* Chart Card */}
            <div className="card" style={{ padding: '40px 20px', textAlign: 'center' }}>
               <div style={{ height: 250 }}>
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart><Pie data={chartData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={0} dataKey="value" stroke="none">
                     {chartData.map((e, idx) => <Cell key={idx} fill={e.color} />)}
                   </Pie><Tooltip /></PieChart>
                 </ResponsiveContainer>
               </div>
               <div style={{ marginTop: 20 }}>
                 <div style={{ fontSize: 18, fontWeight: 700 }}>Total Request <span style={{ fontSize: 22 }}>1298</span></div>
                 <div style={{ display: 'flex', justifyContent: 'center', gap: 30, marginTop: 25 }}>
                    {chartData.map(d => (
                      <div key={d.name} style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: '#64748b' }}>
                          <div style={{ width: 10, height: 10, background: d.color }} /> {d.name}
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{d.value}</div>
                      </div>
                    ))}
                 </div>
               </div>
            </div>

            {/* My Tasks Card */}
            <div className="card" style={{ padding: 25 }}>
               <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>My tasks <span style={{ color: '#94a3b8', fontWeight: 400 }}>(485)</span></h3>
               
               {/* Filters */}
               <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                  <input type="text" placeholder="Site ID" style={{ width: 120, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 4 }} />
                  <select style={{ width: 180, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 4, color: '#94a3b8' }}><option>Process</option></select>
                  <select style={{ width: 150, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 4, color: '#94a3b8' }}><option>Task Status</option></select>
                  <select style={{ width: 130, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 4, color: '#94a3b8' }}><option>SLA Status</option></select>
                  <button className="btn-primary" style={{ padding: '8px 20px', borderRadius: 4 }}>Apply Filter</button>
                  <button style={{ color: '#375982', fontSize: 13, background: 'none' }}>Clear all</button>
               </div>

               <div className="table-wrapper">
                 <table>
                   <thead>
                     <tr>
                       <th>Request ID</th>
                       <th>Site ID</th>
                       <th>Process Name</th>
                       <th>Task Name</th>
                       <th>Task Status</th>
                       <th>SLA Status</th>
                       <th>SLA</th>
                     </tr>
                   </thead>
                   <tbody>
                     {requests.length > 0 ? requests.slice(0, 4).map(r => (
                       <tr key={r.reqId}>
                         <td className="link" onClick={() => navigate(`/requests/${r.reqId}`)}>{r.reqId}</td>
                         <td>{r.siteId}</td>
                         <td>{r.process}</td>
                         <td>{r.taskName}</td>
                         <td><span className="badge badge-gray" style={{ color: '#0d7a75', border: '1px solid #0d7a75' }}>{r.taskStatus}</span></td>
                         <td><span className="badge badge-info">{r.slaStatus}</span></td>
                         <td>{r.sla}</td>
                       </tr>
                     )) : (
                       <tr><td colSpan="7" style={{ textAlign: 'center', padding: 20 }}>No tasks found</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
                  <span className="link" style={{ fontSize: 13 }}>View all task</span>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {[1, 2, 3, 4, '...', 122].map((p, i) => (
                      <button key={i} style={{ padding: '4px 10px', border: p === 1 ? '1px solid #0ea5e9' : '1px solid #e2e8f0', borderRadius: 4, fontSize: 12, color: p === 1 ? '#0ea5e9' : '#64748b' }}>{p}</button>
                    ))}
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'All tasks' && (
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
           <div style={{ padding: '15px 25px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#475569', fontWeight: 600 }}><Filter size={16} /> Filter</div>
              <div style={{ display: 'flex', gap: 10 }}>
                 <div style={{ position: 'relative' }}>
                    <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={16} />
                    <input type="text" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ padding: '8px 12px 8px 35px', border: '1px solid #e2e8f0', borderRadius: 4, width: 250 }} />
                 </div>
                 <button style={{ padding: '8px 20px', border: '1px solid #e2e8f0', borderRadius: 4, background: '#fff' }}>Export ⌵</button>
              </div>
           </div>
           
           <div style={{ flex: 1, overflow: 'auto' }}>
              <table>
                <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#fff' }}>
                  <tr>
                    {RAW_COLUMNS.map(col => <th key={col.id} style={{ minWidth: col.width }}>{col.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map(row => (
                    <tr key={row.reqId} style={{ height: 60 }}>
                      <td className="link" style={{ color: '#375982' }} onClick={() => navigate(`/requests/${row.reqId}`)}>{row.reqId}</td>
                      <td style={{ color: '#444' }}>{row.siteId}</td>
                      <td style={{ color: '#444' }}>{row.process}</td>
                      <td style={{ color: '#444' }}>{row.taskName}</td>
                      <td>
                        <span style={{ 
                          background: '#e0f2f1', color: '#00695c', padding: '4px 12px', 
                          borderRadius: '16px', fontSize: 11, fontWeight: 600, border: '1px solid #b2dfdb' 
                        }}>
                          {row.taskStatus}
                        </span>
                      </td>
                      <td>
                        <span style={{ 
                          background: '#e0f7fa', color: '#006064', padding: '4px 12px', 
                          borderRadius: '16px', fontSize: 11, fontWeight: 600, border: '1px solid #b2ebf2' 
                        }}>
                          {row.slaStatus}
                        </span>
                      </td>
                      <td style={{ color: '#444' }}>{row.sla}</td>
                    </tr>
                  ))}
                  {!filteredRequests.length && <tr><td colSpan="7" style={{ textAlign: 'center', padding: '100px 0', color: '#94a3b8', fontSize: 14 }}>No records found</td></tr>}
                </tbody>
              </table>
           </div>
        </div>
      )}

      {/* Drawer 1: Initiate Process */}
      {drawerOpen && drawerView === 'menu' && (
        <div className="drawer-overlay" onClick={() => { setDrawerOpen(false); resetForm(); }}>
           <div className="drawer" onClick={e => e.stopPropagation()} style={{ width: 450 }}>
              <div className="drawer-header">
                 <span className="drawer-title" style={{ fontSize: 20, color: '#475569' }}>Initiate Process</span>
                 <X className="drawer-close" onClick={() => { setDrawerOpen(false); resetForm(); }} />
              </div>
              <div className="drawer-content" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                 {PROCESS_OPTIONS.map(proc => (
                   <div key={proc.id} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 20 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#94a3b8', fontSize: 24, marginBottom: 10 }}>{proc.icon}</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#334155', marginBottom: 6 }}>{proc.title}</div>
                      <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5, marginBottom: 15 }}>{proc.desc}</div>
                      <button 
                        className="btn-primary" 
                        style={{ padding: '8px 24px', borderRadius: 4 }}
                        onClick={() => setDrawerView('form')}
                      >
                         Initiate Request
                      </button>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      )}

      {/* Drawer 2: Site Acquisition Process (Form) */}
      {drawerOpen && drawerView === 'form' && (
        <div className="drawer-overlay" onClick={() => { setDrawerOpen(false); resetForm(); }}>
           <div className="drawer" onClick={e => e.stopPropagation()} style={{ width: 450 }}>
              <div className="drawer-header" style={{ padding: '20px 30px', background: '#fff' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                    <ArrowLeft style={{ cursor: 'pointer', color: '#64748b' }} onClick={() => { setDrawerView('menu'); resetForm(); }} />
                    <span style={{ fontSize: 18, fontWeight: 600, color: '#475569' }}>Site Acquisition Process</span>
                 </div>
                 <X className="drawer-close" onClick={() => { setDrawerOpen(false); resetForm(); }} />
              </div>

              <div className="drawer-content" style={{ padding: '20px 30px' }}>
                 <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
                    
                    <div className="form-group">
                       <label>Region *</label>
                       <select value={formData.region} onChange={e => handleFieldChange('region', e.target.value)} className={errors.region ? 'error' : ''}>
                          <option value="">Choose an option</option>
                          {masters.regions.map(r => <option key={r} value={r}>{r}</option>)}
                       </select>
                       {errors.region && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>Region is required.</span>}
                    </div>

                    <div className="form-group">
                       <label>District *</label>
                       <select value={formData.district} onChange={e => handleFieldChange('district', e.target.value)} className={errors.district ? 'error' : ''}>
                          <option value="">Choose an option</option>
                          {masters.districts.map(d => <option key={d} value={d}>{d}</option>)}
                       </select>
                       {errors.district && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>District is required.</span>}
                    </div>

                    <div className="form-group">
                       <label>City *</label>
                       <select value={formData.city} onChange={e => handleFieldChange('city', e.target.value)} className={errors.city ? 'error' : ''}>
                          <option value="">Choose an option</option>
                          {masters.cities.map(c => <option key={c} value={c}>{c}</option>)}
                       </select>
                       {errors.city && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>City is required.</span>}
                    </div>

                    <div className="form-group">
                       <label>Geo Type/Location Type/Cluster *</label>
                       <select value={formData.geoType} onChange={e => handleFieldChange('geoType', e.target.value)} className={errors.geoType ? 'error' : ''}>
                          <option value="">Choose an option</option>
                          {['City', 'Village', 'Road', 'Government Location', 'Special Project', 'Others', 'Urban'].map(v => <option key={v} value={v}>{v}</option>)}
                       </select>
                       {errors.geoType && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>Geo Type is required.</span>}
                    </div>

                    <div className="form-group">
                       <label>Latitude of Nominal Point *</label>
                       <input type="text" placeholder="Enter Decimal Value" value={formData.latitude} onChange={e => handleFieldChange('latitude', e.target.value)} className={errors.latitude ? 'error' : ''} />
                       {errors.latitude && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>{errors.latitude === 'Required' ? 'Latitude is required.' : errors.latitude}</span>}
                    </div>

                    <div className="form-group">
                       <label>Longitude of Nominal Point *</label>
                       <input type="text" placeholder="Enter Decimal Value" value={formData.longitude} onChange={e => handleFieldChange('longitude', e.target.value)} className={errors.longitude ? 'error' : ''} />
                       {errors.longitude && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>{errors.longitude === 'Required' ? 'Longitude is required.' : errors.longitude}</span>}
                    </div>

                    <div className="form-group">
                       <label>Search Ring Radius (Meter) *</label>
                       <input type="text" placeholder="Enter Decimal Value" value={formData.radius} onChange={e => handleFieldChange('radius', e.target.value)} className={errors.radius ? 'error' : ''} />
                       {errors.radius && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>{errors.radius === 'Required' ? 'Radius is required.' : errors.radius}</span>}
                    </div>

                    <div className="form-group">
                       <label>Project Name *</label>
                       <input type="text" placeholder="Enter Alphanumeric" value={formData.projectName} maxLength={20} onChange={e => handleFieldChange('projectName', e.target.value)} className={errors.projectName ? 'error' : ''} />
                       {errors.projectName && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>Project Name is required.</span>}
                    </div>

                    <div className="form-group">
                       <label>Customer SiteId *</label>
                       <input type="text" placeholder="Enter Alphanumeric" value={formData.customerSiteId} maxLength={20} onChange={e => handleFieldChange('customerSiteId', e.target.value)} className={errors.customerSiteId ? 'error' : ''} />
                       {errors.customerSiteId && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>Customer SiteId is required.</span>}
                    </div>

                    <div className="form-group">
                       <label>Requesting Customer *</label>
                       <select value={formData.requestingCustomer} onChange={e => handleFieldChange('requestingCustomer', e.target.value)} className={errors.requestingCustomer ? 'error' : ''}>
                          <option value="">Choose an option</option>
                          {masters.operators.map(o => <option key={o} value={o}>{o}</option>)}
                       </select>
                       {errors.requestingCustomer && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>Requesting Customer is required.</span>}
                    </div>

                    <div className="form-group">
                       <label>iProject RequestId *</label>
                       <input type="text" placeholder="Enter Alphanumeric" value={formData.iProjectId} maxLength={20} onChange={e => handleFieldChange('iProjectId', e.target.value)} className={errors.iProjectId ? 'error' : ''} />
                       {errors.iProjectId && <span style={{ color: '#ff4d4f', fontSize: 11, marginTop: 4 }}>iProject RequestId is required.</span>}
                    </div>

                    <div className="form-group">
                       <label>Request Type</label>
                       <input type="text" value="BTS" disabled />
                    </div>

                    <div className="form-group">
                       <label>Version</label>
                       <input type="text" value="1.0" disabled />
                    </div>

                    <div style={{ display: 'flex', gap: 15, marginTop: 10, paddingBottom: 40 }}>
                       <button className="btn-primary" style={{ padding: '10px 30px', borderRadius: 4, background: '#375982' }} onClick={handleInitiate}>Initiate Site Acquisition</button>
                       <button className="md-btn" style={{ padding: '10px 30px', borderRadius: 4 }} onClick={() => { setDrawerOpen(false); resetForm(); }}>Cancel</button>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Success Modal */}
      {successPopup && (
        <div className="modal-overlay">
           <div className="modal-dialog" style={{ textAlign: 'center', width: 500, padding: '40px 30px' }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: '#334155', marginBottom: 20 }}>Request Initiation Details</h2>
              <p style={{ color: '#64748b', fontSize: 13, marginBottom: 25 }}>BTS Process initiated successfully.</p>
              
              <div style={{ background: '#f8fafc', padding: 20, borderRadius: 8, marginBottom: 30, textAlign: 'left' }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ color: '#94a3b8' }}>Site ID:</span>
                    <span style={{ fontWeight: 600, color: '#334155' }}>{successPopup.siteId}</span>
                 </div>
                 <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#94a3b8' }}>Request ID:</span>
                    <span className="link" style={{ fontWeight: 600 }} onClick={() => navigate(`/requests/${successPopup.id}`)}>{successPopup.id}</span>
                 </div>
              </div>

              <button className="btn-primary" style={{ width: '100%', padding: '12px', borderRadius: 6 }} onClick={() => { setSuccessPopup(null); setActiveTab('All tasks'); }}>
                 Click Here to view All Request page
              </button>
           </div>
        </div>
      )}

    </div>
  );
}
