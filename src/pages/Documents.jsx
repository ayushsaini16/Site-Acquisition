import { useState } from 'react';
import { StatusBadge } from '../components/shared';
import { formatDate } from '../utils/helpers';

export default function Documents() {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState([
    { id: 1, name: 'Site_Feasibility_Report_SAR001.pdf', size: '2.4 MB', type: 'PDF', uploadedBy: 'Rohit Sharma', date: '2025-03-02', status: 'Verified' },
    { id: 2, name: 'Landlord_Aadhar_LL001.jpg', size: '850 KB', type: 'Image', uploadedBy: 'Meera Iyer', date: '2025-03-04', status: 'Pending Verification' },
    { id: 3, name: 'NOC_Municipal_Corporation.pdf', size: '1.1 MB', type: 'PDF', uploadedBy: 'Vikram Singh', date: '2025-03-05', status: 'Verified' },
    { id: 4, name: 'Draft_Lease_Agreement_V1.docx', size: '320 KB', type: 'Word', uploadedBy: 'Legal Team', date: '2025-03-08', status: 'Under Review' },
  ]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (newFiles) => {
    const arr = Array.from(newFiles).map((f, i) => ({
      id: Date.now() + i,
      name: f.name,
      size: (f.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: f.name.split('.').pop().toUpperCase(),
      uploadedBy: 'Abhishek Bisht',
      date: new Date().toISOString().split('T')[0],
      status: 'Uploaded',
    }));
    setFiles(prev => [...arr, ...prev]);
  };

  const removeFile = (id) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const getFileIcon = (type) => {
    if (['PDF'].includes(type)) return '📄';
    if (['JPG', 'JPEG', 'PNG', 'IMAGE'].includes(type)) return '🖼️';
    if (['DOC', 'DOCX', 'WORD'].includes(type)) return '📝';
    if (['XLS', 'XLSX', 'EXCEL'].includes(type)) return '📊';
    return '📁';
  };

  return (
    <div>
      <div className="page-title-area">
        <div>
          <div className="page-title">Document Management</div>
          <div className="page-subtitle">Centralized repository for all site and lease documents</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: 24, alignItems: 'start' }}>
        {/* Upload Panel */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📤 Upload Document</div>
          </div>
          <div className="card-body">
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Select Request / Site</label>
              <select>
                <option value="">-- Associate with a Request --</option>
                <option value="SAR-2025-001">SAR-2025-001 - Andheri East BTS</option>
                <option value="SAR-2025-002">SAR-2025-002 - Connaught Place</option>
                <option value="SAR-2025-003">SAR-2025-003 - Koramangala Tower</option>
              </select>
            </div>
            
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label>Document Category</label>
              <select>
                <option value="">-- Select Category --</option>
                <option value="feasibility">Site Feasibility Report</option>
                <option value="id_proof">Landlord ID Proof (PAN/Aadhar)</option>
                <option value="ownership">Property Ownership Documents</option>
                <option value="noc">NOC / Approvals</option>
                <option value="draft_lease">Draft Lease Agreement</option>
                <option value="final_lease">Final Registered Lease</option>
                <option value="other">Other Supporting Docs</option>
              </select>
            </div>

            <div 
              className={`upload-zone ${dragActive ? 'dragover' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="upload-zone-icon">📥</div>
              <div className="upload-zone-text">Drag & drop files here</div>
              <div className="upload-zone-hint">or click to browse</div>
              <input 
                type="file" 
                multiple 
                onChange={handleFileChange} 
                style={{ opacity: 0, position: 'absolute', inset: 0, width: '100%', cursor: 'pointer' }} 
              />
            </div>
          </div>
        </div>

        {/* Recent Documents Panel */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📁 Recent Documents</div>
            <div style={{ display: 'flex', gap: 10 }}>
              <input type="text" placeholder="Search files..." style={{ padding: '6px 12px', fontSize: 13, minWidth: 200 }} />
            </div>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Size</th>
                  <th>Uploaded By</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {files.map(f => (
                  <tr key={f.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 20 }}>{getFileIcon(f.type)}</span>
                        <div>
                          <div style={{ fontWeight: 600, color: '#1a6fc4', fontSize: 13 }}>{f.name}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase' }}>{f.type} Document</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 12.5, color: '#64748b' }}>{f.size}</td>
                    <td>{f.uploadedBy}</td>
                    <td>{formatDate(f.date)}</td>
                    <td>
                      <StatusBadge status={f.status} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-sm btn-secondary">View</button>
                        <button className="btn btn-sm btn-gray" title="Download">⬇️</button>
                        <button className="file-remove" onClick={() => removeFile(f.id)} title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
