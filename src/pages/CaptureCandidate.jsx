import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storage } from '../utils/storage';
import toast from 'react-hot-toast';

export default function CaptureCandidate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [activeTab, setActiveTab] = useState('General Details');
  
  const [formData, setFormData] = useState({
    candidateId: 'SAQ-CAND-001',
    candidateName: '',
    priority: 'Medium',
    ranking: 'Primary',
    propertyType: 'Land',
    towerType: 'Green Field',
    latitude: '',
    longitude: '',
    distance: '',
    address: '',
    city: '',
    district: '',
    region: ''
  });

  useEffect(() => {
    const all = storage.getRequests();
    const found = all.find(r => r.reqId === id);
    if (found) {
      setRequest(found);
      setFormData(prev => ({
        ...prev,
        city: found.city,
        district: found.district,
        region: found.region,
        latitude: found.latitude,
        longitude: found.longitude
      }));
    }
  }, [id]);

  if (!request) return <div style={{ padding: 40 }}>Loading...</div>;

  const handleSave = () => {
    toast.success('Candidate data saved successfully.');
  };

  const handleSubmit = () => {
    toast.success('Candidate captured and submitted.');
    navigate(`/requests/${id}`);
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100%', paddingBottom: 50 }}>
       <div style={{ background: '#fff', padding: '15px 25px', borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#64748b' }}>
             Requests <span>›</span> {id} <span>›</span> Capture Candidate
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1a365d', marginTop: 10 }}>Capture New Candidate</h1>
       </div>

       <div style={{ padding: '0 25px', display: 'flex', gap: 30, background: '#fff', borderBottom: '1px solid #e2e8f0' }}>
         {['Site Selection Details', 'General Details'].map(tab => (
           <div 
             key={tab} 
             onClick={() => setActiveTab(tab)}
             style={{ padding: '15px 5px', fontSize: 13, fontWeight: activeTab === tab ? 600 : 500, color: activeTab === tab ? '#1a365d' : '#64748b', cursor: 'pointer', borderBottom: activeTab === tab ? '3px solid #1a365d' : '3px solid transparent' }}
           >
             {tab}
           </div>
         ))}
       </div>

       <div style={{ padding: '25px 150px' }}>
          <div className="card" style={{ padding: 30 }}>
            {activeTab === 'Site Selection Details' ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                 <div className="form-group"><label>Region</label><input disabled value={request.region} /></div>
                 <div className="form-group"><label>District</label><input disabled value={request.district} /></div>
                 <div className="form-group"><label>City</label><input disabled value={request.city} /></div>
                 <div className="form-group"><label>Geo Type</label><input disabled value={request.geoType} /></div>
                 <div className="form-group"><label>Nominal Latitude</label><input disabled value={request.latitude} /></div>
                 <div className="form-group"><label>Nominal Longitude</label><input disabled value={request.longitude} /></div>
                 <div className="form-group"><label>Search Ring Radius</label><input disabled value={request.radius} /></div>
                 <div className="form-group"><label>Project Name</label><input disabled value={request.projectName} /></div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                 <div className="form-group"><label>Candidate ID</label><input value={formData.candidateId} disabled /></div>
                 <div className="form-group"><label>Candidate Name *</label><input value={formData.candidateName} onChange={e => setFormData({...formData, candidateName: e.target.value})} placeholder="Enter Name" /></div>
                 
                 <div className="form-group">
                    <label>Priority *</label>
                    <div style={{ display: 'flex', gap: 15, marginTop: 5 }}>
                       {['High', 'Medium', 'Low'].map(p => (
                         <label key={p} style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 5 }}>
                           <input type="radio" checked={formData.priority === p} onChange={() => setFormData({...formData, priority: p})} /> {p}
                         </label>
                       ))}
                    </div>
                 </div>

                 <div className="form-group">
                    <label>Ranking *</label>
                    <select value={formData.ranking} onChange={e => setFormData({...formData, ranking: e.target.value})}>
                       <option>Primary</option>
                       <option>Secondary</option>
                       <option>Backup</option>
                    </select>
                 </div>

                 <div className="form-group">
                    <label>Property Type *</label>
                    <select value={formData.propertyType} onChange={e => setFormData({...formData, propertyType: e.target.value})}>
                       <option>Land</option>
                       <option>Roof Top</option>
                    </select>
                 </div>

                 <div className="form-group">
                    <label>Tower Type *</label>
                    <select value={formData.towerType} onChange={e => setFormData({...formData, towerType: e.target.value})}>
                       <option>Green Field</option>
                       <option>Roof Top Tower</option>
                    </select>
                 </div>

                 <div className="form-group"><label>Candidate Latitude *</label><input value={formData.latitude} onChange={e => setFormData({...formData, latitude: e.target.value})} /></div>
                 <div className="form-group"><label>Candidate Longitude *</label><input value={formData.longitude} onChange={e => setFormData({...formData, longitude: e.target.value})} /></div>
                 <div className="form-group"><label>Distance from Nominal (M) *</label><input value={formData.distance} onChange={e => setFormData({...formData, distance: e.target.value})} /></div>
                 
                 <div className="form-group" style={{ gridColumn: 'span 2' }}>
                   <label>Address *</label>
                   <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Enter Full Address" style={{ height: 80 }} />
                 </div>

                 <div className="form-group"><label>City</label><input disabled value={formData.city} /></div>
                 <div className="form-group"><label>District</label><input disabled value={formData.district} /></div>
                 <div className="form-group"><label>Region</label><input disabled value={formData.region} /></div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 30 }}>
               <button className="md-btn" onClick={() => navigate(`/requests/${id}`)}>Cancel</button>
               <button className="md-btn" onClick={handleSave} style={{ border: '1px solid #375982', color: '#375982' }}>Save</button>
               <button className="btn btn-primary" onClick={handleSubmit}>Submit</button>
            </div>
          </div>
       </div>
    </div>
  );
}
