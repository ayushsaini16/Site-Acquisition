import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storage } from '../utils/storage';
import toast from 'react-hot-toast';
import { ChevronDown, Edit3, ArrowLeft, X, UserPlus, Settings, AlertCircle, Info, Calendar } from 'lucide-react';

export default function SiteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [activeTab, setActiveTab] = useState('Overview');
  const [isDoable, setIsDoable] = useState(null);
  const [reason, setReason] = useState('');
  const [comments, setComments] = useState('');
  const [radius, setRadius] = useState(1);
  const [isEditingTask, setIsEditingTask] = useState(false);

  useEffect(() => {
    const all = storage.getRequests();
    const found = all.find(r => r.reqId === id);
    if (found) {
      setRequest(found);
      setRadius(found.radius || 1);
    }
  }, [id]);

  if (!request) return <div style={{ padding: 40 }}>Loading...</div>;

  const handleSave = () => {
    toast.success('Saved - Task has been saved.');
    // Persistence logic here
  };

  const handleSubmit = () => {
    toast.success('Submitted - Task has been submitted.');
    navigate('/requests');
  };

  return (
    <div style={{ background: '#f5f7f9', minHeight: '100%', paddingBottom: 50 }}>
      {/* Top Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '10px 25px', borderBottom: '1px solid #e2e8f0' }}>
         <div style={{ fontSize: 18, fontWeight: 600, color: '#1e293b' }}>Site Detail</div>
         <div style={{ display: 'flex', gap: 20 }}>
            <span style={{ cursor: 'pointer' }}>🔔</span>
            <span style={{ cursor: 'pointer' }}>▦</span>
            <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#ccc', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>US</div>
         </div>
      </div>

      <div style={{ padding: '15px 25px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#94a3b8', marginBottom: 20 }}>
           <span>›</span> Sites <span>›</span> {activeTab}
        </div>

        {/* Info Header Card */}
        <div className="card" style={{ padding: '15px 25px', display: 'flex', alignItems: 'center', gap: 25, position: 'relative', marginBottom: 2 }}>
           <div style={{ width: 45, height: 45, background: '#7c3aed', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', padding: 10, flexShrink: 0 }}>
              <Settings size={22} />
           </div>
           <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 15, marginBottom: 8 }}>
                 <span style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>{request.siteId}</span>
                 <div style={{ border: '1px solid #0ea5e9', color: '#0ea5e9', display: 'flex', alignItems: 'center', gap: 10, padding: '2px 10px', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>
                    BTS <ChevronDown size={14} />
                 </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                 {[{l: 'Customer Site ID', v: request.customerSiteId || '1'}, {l: 'Region', v: request.region}, {l: 'City', v: request.city}, {l: 'Request ID', v: request.reqId}, {l: 'Requesting Customer', v: request.requestingCustomer}, {l: 'Landlord Name', v: ''}].map(tag => (
                   <span key={tag.l} style={{ fontSize: 11, background: '#f1f5f9', padding: '3px 10px', borderRadius: 20, color: '#64748b' }}>
                     {tag.l} <span style={{ fontWeight: 600, color: '#334155' }}>{tag.v || 'NA'}</span>
                   </span>
                 ))}
              </div>
           </div>
           <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
              <button style={{ border: '1px solid #e2e8f0', background: '#fff', color: '#64748b', padding: '6px 10px', borderRadius: 6 }}><Edit3 size={16} /></button>
              <button style={{ background: '#fff', border: '1px solid #cbd5e1', color: '#64748b', padding: '6px 15px', borderRadius: 6, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>Action <ChevronDown size={14} /></button>
           </div>
        </div>

        {/* Tabs Bar */}
        <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: 35, padding: '0 25px' }}>
           {['Overview', 'Site Info', 'Landlord', 'Contract', 'Documents', 'Activity Log', 'Incidents', 'Reports'].map(tab => (
             <div 
               key={tab} 
               onClick={() => setActiveTab(tab)}
               style={{ 
                 padding: '12px 2px', fontSize: 13, cursor: 'pointer', 
                 color: activeTab === tab ? '#1a365d' : '#64748b', 
                 fontWeight: activeTab === tab ? 600 : 500,
                 borderBottom: activeTab === tab ? '3px solid #1a365d' : '3px solid transparent'
               }}
             >
               {tab}
             </div>
           ))}
        </div>
      </div>

      <div style={{ padding: '0 25px 25px 25px', display: 'flex', gap: 20 }}>
        {/* Left Side Bar - Only shown on Overview */}
        {activeTab === 'Overview' && (
          <div style={{ width: 280, flexShrink: 0 }}>
             <div className="card" style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#94a3b8' }}>
                   <Settings size={16} />
                   <span style={{ fontSize: 13 }}>{request.reqId}-0</span>
                   <span style={{ fontWeight: 600, color: '#64748b' }}>Request Details</span>
                </div>
                
                <div style={{ display: 'flex', padding: 15, border: '1px solid #cbd5e1', borderRadius: 8, gap: 15, position: 'relative' }}>
                   <div style={{ background: '#cbd5e1', width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>1</div>
                   <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>{request.reqId}-1 - Int & Oper</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', lineHeight: 1.4 }}>Review and Validate Scope/Search Ring</div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                         <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <img src="https://i.pravatar.cc/24?u=tanvi" alt="avatar" style={{ width: 24, height: 24, borderRadius: '50%' }} />
                            <span style={{ fontSize: 12, color: '#444' }}>Tanvi Gaur</span>
                         </div>
                         <UserPlus size={16} style={{ color: '#64748b', cursor: 'pointer' }} />
                      </div>
                   </div>
                   <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 4, background: '#1a365d', borderTopRightRadius: 8, borderBottomRightRadius: 8 }}></div>
                </div>

                <div style={{ color: '#94a3b8', fontSize: 12, marginLeft: 45 }}>
                   {request.reqId}-2 - Int & Oper
                </div>
             </div>
          </div>
        )}

        {/* Right Tab Content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
           {activeTab !== 'Overview' && (
             <div style={{ background: '#fffef0', border: '1px solid #fde68a', borderRadius: 4, padding: '15px 25px', display: 'flex', alignItems: 'center', gap: 15 }}>
                <AlertCircle style={{ color: '#f59e0b' }} size={24} />
                <div>
                   <div style={{ fontWeight: 700, color: '#92400e', fontSize: 14 }}>Ongoing Request</div>
                   <div style={{ fontSize: 13, color: '#b45309', marginTop: 2 }}>Site Acquisition Process is in progress.</div>
                </div>
             </div>
           )}

           {activeTab === 'Overview' && (
             <>
               {/* Card: Task Description */}
               <div className="card" style={{ padding: '0 0' }}>
             <div style={{ padding: '15px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#475569' }}>
                   <Info size={18} /> Task Description
                </div>
                <div style={{ padding: 6, border: '1px solid #cbd5e1', borderRadius: 6, cursor: 'pointer' }}><Edit3 size={15} /></div>
             </div>
             <div style={{ padding: '20px 25px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px 0' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                   <div style={{ display: 'flex', gap: 60 }}>
                      <span style={{ fontSize: 12, color: '#94a3b8', width: 120 }}>Plan Start Date</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>NA</span>
                   </div>
                   <div style={{ display: 'flex', gap: 60 }}>
                      <span style={{ fontSize: 12, color: '#94a3b8', width: 120 }}>Plan End Date</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>NA</span>
                   </div>
                   <div style={{ display: 'flex', gap: 60 }}>
                      <span style={{ fontSize: 12, color: '#94a3b8', width: 120 }}>SLA</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>1 Day(s)</span>
                   </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                   <div style={{ display: 'flex', gap: 60 }}>
                      <span style={{ fontSize: 12, color: '#94a3b8', width: 120 }}>Actual Start Date</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>19.03.2025</span>
                   </div>
                   <div style={{ display: 'flex', gap: 60 }}>
                      <span style={{ fontSize: 12, color: '#94a3b8', width: 120 }}>Actual End Date</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>NA</span>
                   </div>
                   <div style={{ display: 'flex', gap: 60 }}>
                      <span style={{ fontSize: 12, color: '#94a3b8', width: 120 }}>Request Priority</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Medium</span>
                   </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                   <div style={{ display: 'flex', gap: 60 }}>
                      <span style={{ fontSize: 12, color: '#94a3b8', width: 120 }}>Forecast Start Date</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>19.03.2025</span>
                   </div>
                   <div style={{ display: 'flex', gap: 60 }}>
                      <span style={{ fontSize: 12, color: '#94a3b8', width: 120 }}>Forecast End Date</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>19.03.2025</span>
                   </div>
                   <div style={{ display: 'flex', gap: 60 }}>
                      <span style={{ fontSize: 12, color: '#94a3b8', width: 120 }}>Task Status</span>
                      <span style={{ 
                        fontSize: 11, border: '1px solid #14b8a6', color: '#14b8a6', 
                        padding: '2px 14px', borderRadius: 16, fontWeight: 600 
                      }}>Assigned</span>
                   </div>
                </div>
             </div>
           </div>

          {/* Card: Initial Survey Request */}
          <div className="card" style={{ padding: 0 }}>
             <div style={{ padding: '15px 20px', borderBottom: '1px solid #e2e8f0', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10, color: '#475569' }}>
               <span>⌄</span> Initial Survey Request
             </div>
             
             <div style={{ padding: 20 }}>
                {/* Map Mock */}
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden', marginBottom: 20 }}>
                   <div style={{ padding: '10px 15px', borderBottom: '1px solid #e2e8f0', fontWeight: 600, fontSize: 12 }}>Map View</div>
                   <div style={{ padding: 15, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 15 }}>
                      <div className="form-group"><label>Region</label><input disabled value={request.region} /></div>
                      <div className="form-group"><label>District</label><input disabled value={request.district} /></div>
                      <div className="form-group"><label>City</label><input disabled value={request.city} /></div>
                      <div className="form-group"><label>MAP Search Ring Radius (Meters)</label><input type="number" value={radius} onChange={e => setRadius(e.target.value)} /></div>
                   </div>
                   <div style={{ height: 350, position: 'relative', background: '#e0f2fe' }}>
                      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: 100, height: 100, border: '2px solid rgba(14, 165, 233, 0.5)', background: 'rgba(14, 165, 233, 0.1)', borderRadius: '50%' }} />
                      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', color: 'red', fontSize: 24 }}>📍</div>
                      <div style={{ position: 'absolute', right: 20, top: 20, background: '#fff', padding: 10, borderRadius: 4, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                         <div style={{ fontSize: 11, fontWeight: 600, borderBottom: '1px solid #eee', marginBottom: 5 }}>Map Legends</div>
                         <div style={{ fontSize: 11 }}><span style={{ color: 'green' }}>📡</span> Active Site</div>
                         <div style={{ fontSize: 11 }}><span style={{ color: 'blue' }}>↪</span> Ready For Lease</div>
                         <div style={{ fontSize: 11 }}><span style={{ color: 'red' }}>📍</span> Nominal Point</div>
                      </div>
                      <div style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 5 }}>
                         <button style={{ padding: '4px 15px', background: '#fff', border: '1px solid #ccc', borderRadius: 4, fontSize: 12 }}>Map</button>
                         <button style={{ padding: '4px 15px', background: '#fff', border: 'none', borderRadius: 4, fontSize: 12, color: '#888' }}>Satellite</button>
                      </div>
                   </div>
                </div>

                {/* Form Panels */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
                   <div className="form-group"><label>Geo Type *</label>
                    <select defaultValue={request.geoType}><option>{request.geoType}</option></select>
                   </div>
                   <div className="form-group"><label>Latitude *</label><input defaultValue={request.latitude} /></div>
                   <div className="form-group"><label>Longitude *</label><input defaultValue={request.longitude} /></div>
                   <div className="form-group"><label>Project Name *</label><input defaultValue={request.projectName} /></div>
                   <div className="form-group"><label>Customer Site ID *</label><input defaultValue={request.customerSiteId} /></div>
                   <div className="form-group"><label>Requesting Customer *</label>
                    <select defaultValue={request.requestingCustomer}><option>{request.requestingCustomer}</option></select>
                   </div>
                   <div className="form-group"><label>Request Type</label><input disabled value="BTS" /></div>
                   <div className="form-group"><label>Version</label><input disabled value="1.0" /></div>
                </div>
             </div>
          </div>

          {/* Panel 2: Review Decision */}
          <div className="card" style={{ padding: 20 }}>
             <div style={{ fontWeight: 600, marginBottom: 20, color: '#475569' }}>Review and Validate Scope/Search Ring</div>
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div>
                   <label style={{ fontSize: 12, marginBottom: 10, display: 'block' }}>Is this request doable? *</label>
                   <div style={{ display: 'flex', gap: 20 }}>
                      <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input type="radio" name="doable" checked={isDoable === true} onChange={() => setIsDoable(true)} /> Yes
                      </label>
                      <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input type="radio" name="doable" checked={isDoable === false} onChange={() => setIsDoable(false)} /> No
                      </label>
                   </div>
                </div>
                {isDoable === false && (
                  <div className="form-group">
                    <label>Specify Reason *</label>
                    <select value={reason} onChange={e => setReason(e.target.value)}>
                       <option value="">Choose an Option</option>
                       {['Blocked area', 'Inaccessible Plot', 'Not accessible by road', 'Protected by government', 'Environmental issues', 'Others'].map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                )}
             </div>
          </div>

          {/* Panel 3: Justification */}
          <div className="card" style={{ padding: 20 }}>
             <div className="form-group">
                <label>Justification Comments {isDoable === false ? '*' : ''}</label>
                <textarea 
                  value={comments} 
                  onChange={e => setComments(e.target.value)} 
                  placeholder="Enter Comments"
                  style={{ height: 100 }}
                />
             </div>
          </div>

          {/* Bottom Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
             <button className="md-btn" onClick={() => navigate('/requests')}>Cancel</button>
             <button className="md-btn" onClick={handleSave} style={{ border: '1px solid #375982', color: '#375982' }}>Save</button>
             <button className="btn btn-primary" onClick={handleSubmit}>Submit</button>
          </div>
        </>
      )}
    </div>
  </div>
</div>
);
}
