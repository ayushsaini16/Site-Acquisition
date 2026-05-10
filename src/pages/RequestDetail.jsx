import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { requestsApi, approvalsApi } from '../services/api';
import { StatusBadge, Spinner } from '../components/shared';
import { formatDate, formatINR } from '../utils/helpers';

export default function RequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [req, setReq] = useState(null);
  const [approval, setApproval] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    Promise.all([
      requestsApi.getById(id),
      approvalsApi.getAll(),
    ]).then(([r, aprs]) => {
      setReq(r);
      setApproval(aprs.find(a => a.requestNo === r?.requestNo));
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!req) return <div style={{ padding: 40, textAlign: 'center' }}>Request not found.</div>;

  return (
    <div>
      {/* Header */}
      <div className="page-title-area">
        <div>
          <div className="page-title">{req.requestNo}</div>
          <div className="page-subtitle">{req.siteName} · {req.circle}</div>
        </div>
        <div className="page-actions">
          <StatusBadge status={req.status} />
          <button className="btn btn-gray" onClick={() => navigate('/requests')}>← Back</button>
          <button className="btn btn-primary" onClick={() => navigate(`/requests/${id}/edit`)}>✏️ Edit</button>
        </div>
      </div>

      {/* Summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Request Type', value: req.requestType },
          { label: 'Priority', value: <span className={`priority-${req.priority?.toLowerCase()}`}>● {req.priority}</span> },
          { label: 'Requested By', value: req.requestedBy },
          { label: 'Assigned To', value: req.assignedTo },
          { label: 'Due Date', value: formatDate(req.dueDate) },
        ].map(item => (
          <div key={item.label} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 16px' }}>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{item.label}</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{item.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="tabs" style={{ padding: '0 20px' }}>
          {['details', 'property', 'landlord', 'approval', 'documents'].map(t => (
            <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {{ details: '📋 Details', property: '🏗️ Property', landlord: '👤 Landlord', approval: '✅ Approval', documents: '📁 Documents' }[t]}
            </button>
          ))}
        </div>

        <div className="card-body">
          {/* Details tab */}
          {activeTab === 'details' && (
            <div>
              <div className="section-heading">Site Information</div>
              <div className="detail-grid" style={{ marginBottom: 24 }}>
                {[
                  { label: 'Site ID', value: req.siteId },
                  { label: 'Site Name', value: req.siteName },
                  { label: 'Request No.', value: req.requestNo },
                  { label: 'Request Type', value: req.requestType },
                  { label: 'Circle', value: req.circle },
                  { label: 'Region', value: req.region },
                  { label: 'Area Type', value: req.areaType },
                  { label: 'Land Area', value: req.landArea ? `${req.landArea} ${req.areaUnit}` : '—' },
                  { label: 'Status', value: <StatusBadge status={req.status} /> },
                  { label: 'Priority', value: req.priority },
                  { label: 'Requested On', value: formatDate(req.requestedOn) },
                  { label: 'Due Date', value: formatDate(req.dueDate) },
                  { label: 'Requested By', value: req.requestedBy },
                  { label: 'Assigned To', value: req.assignedTo },
                ].map(item => (
                  <div key={item.label} className="detail-item">
                    <span className="detail-label">{item.label}</span>
                    <span className="detail-value">{item.value || '—'}</span>
                  </div>
                ))}
              </div>
              {req.remarks && (
                <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, padding: '12px 16px' }}>
                  <div style={{ fontWeight: 600, fontSize: 12, color: '#92400e', marginBottom: 4 }}>📝 REMARKS</div>
                  <div style={{ fontSize: 13.5, color: '#78350f' }}>{req.remarks}</div>
                </div>
              )}
            </div>
          )}

          {/* Property tab */}
          {activeTab === 'property' && (
            <div>
              <div className="section-heading">Property & Location Details</div>
              <div className="detail-grid">
                {[
                  { label: 'State', value: req.circle },
                  { label: 'Region', value: req.region },
                  { label: 'Area Type', value: req.areaType },
                  { label: 'Land Area', value: req.landArea ? `${req.landArea} ${req.areaUnit}` : '—' },
                  { label: 'Survey No.', value: '—' },
                  { label: 'Plot No.', value: '—' },
                ].map(item => (
                  <div key={item.label} className="detail-item">
                    <span className="detail-label">{item.label}</span>
                    <span className="detail-value">{item.value || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Landlord tab */}
          {activeTab === 'landlord' && (
            <div>
              <div className="section-heading">Landlord / Land Owner Details</div>
              <div className="detail-grid">
                {[
                  { label: 'Land Owner', value: req.landOwner },
                  { label: 'Status', value: '—' },
                  { label: 'Contact', value: '—' },
                  { label: 'Email', value: '—' },
                ].map(item => (
                  <div key={item.label} className="detail-item">
                    <span className="detail-label">{item.label}</span>
                    <span className="detail-value">{item.value || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Approval tab */}
          {activeTab === 'approval' && (
            <div>
              <div className="section-heading">Approval Workflow</div>
              {approval ? (
                <div className="approval-timeline">
                  {approval.steps.map((step) => (
                    <div key={step.stepNo} className="timeline-item">
                      <div className={`timeline-dot ${step.status === 'Completed' ? 'done' : step.status === 'In Progress' ? 'active' : 'pending'}`}>
                        {step.status === 'Completed' ? '✓' : step.stepNo}
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-title">{step.title}</div>
                        <div className="timeline-meta">
                          Assignee: {step.assignee}
                          {step.completedOn && ` · Completed: ${formatDate(step.completedOn)}`}
                          {' · '}<StatusBadge status={step.status} />
                        </div>
                        {step.remarks && <div className="timeline-note">💬 {step.remarks}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: '#64748b', fontSize: 13.5, padding: '20px 0' }}>No approval workflow found for this request.</div>
              )}
            </div>
          )}

          {/* Documents tab */}
          {activeTab === 'documents' && (
            <div>
              <div className="section-heading">Uploaded Documents</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { name: 'Site Feasibility Report.pdf', size: '1.2 MB', type: '📄', status: 'Verified' },
                  { name: 'Landlord ID Proof.jpg', size: '450 KB', type: '🖼️', status: 'Pending' },
                  { name: 'NOC - Municipal.pdf', size: '890 KB', type: '📄', status: 'Pending' },
                ].map((doc, i) => (
                  <div key={i} className="file-item">
                    <span className="file-icon">{doc.type}</span>
                    <div className="file-info">
                      <div className="file-name">{doc.name}</div>
                      <div className="file-size">{doc.size}</div>
                    </div>
                    <StatusBadge status={doc.status} />
                    <button className="btn btn-sm btn-secondary">Download</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
