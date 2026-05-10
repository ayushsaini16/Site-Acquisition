import { useState, useEffect } from 'react';
import { approvalsApi } from '../services/api';
import { StatusBadge, Spinner } from '../components/shared';
import { formatDate, useToast } from '../utils/helpers';

export default function Approvals() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [actionModal, setActionModal] = useState(false);
  const [actionStep, setActionStep] = useState(null);
  const [actionType, setActionType] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    approvalsApi.getAll().then(data => {
      setApprovals(data);
      if (data.length > 0) setSelected(data[0]);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openAction = (step, type) => {
    setActionStep(step);
    setActionType(type);
    setRemarks('');
    setActionModal(true);
  };

  const submitAction = async () => {
    if (!remarks.trim()) { toast.error('Please add remarks before taking action.'); return; }
    setSubmitting(true);
    try {
      const updated = await approvalsApi.approve(selected.id, actionStep.stepNo, remarks);
      setApprovals(prev => prev.map(a => a.id === selected.id ? updated : a));
      setSelected(updated);
      toast.success(`Step ${actionStep.stepNo} ${actionType === 'approve' ? 'approved' : 'rejected'} successfully!`);
      setActionModal(false);
    } catch { toast.error('Action failed.'); }
    finally { setSubmitting(false); }
  };

  const getProgressPct = (steps) => {
    const done = steps.filter(s => s.status === 'Completed').length;
    return Math.round((done / steps.length) * 100);
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="page-title-area">
        <div>
          <div className="page-title">Approval Workflow</div>
          <div className="page-subtitle">Review and take action on pending approvals</div>
        </div>
        <span className="badge badge-warning" style={{ fontSize: 13, padding: '6px 14px' }}>
          🔔 {approvals.flatMap(a => a.steps).filter(s => s.status === 'In Progress').length} Pending Actions
        </span>
      </div>

      {approvals.length === 0 ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0', fontSize: 15, color: '#64748b' }}>
          No approvals pending.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }}>
          {/* Left – approval list */}
          <div className="card" style={{ height: 'fit-content' }}>
            <div className="card-header">
              <div className="card-title">📋 Requests</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {approvals.map(apr => {
                const pct = getProgressPct(apr.steps);
                const isSelected = selected?.id === apr.id;
                return (
                  <div
                    key={apr.id}
                    onClick={() => setSelected(apr)}
                    style={{
                      padding: '14px 18px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #f1f5f9',
                      background: isSelected ? '#e8f1fb' : 'transparent',
                      transition: 'all .15s',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: isSelected ? '#1a6fc4' : '#1e293b' }}>{apr.requestNo}</div>
                      <span className="badge badge-gray" style={{ fontSize: 11 }}>{apr.requestType}</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: '#64748b', marginBottom: 8 }}>{apr.siteName}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 5, background: '#e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? '#10b981' : '#1a6fc4', borderRadius: 10, transition: 'width .3s' }} />
                      </div>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', minWidth: 30 }}>{pct}%</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                      {apr.steps.filter(s => s.status === 'Completed').length}/{apr.steps.length} steps done
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right – detail */}
          {selected && (
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">✅ {selected.requestNo} – Approval Trail</div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>{selected.siteName} · {selected.requestType}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1a6fc4' }}>{getProgressPct(selected.steps)}% complete</span>
                </div>
              </div>
              <div className="card-body">
                {/* Progress bar */}
                <div style={{ height: 8, background: '#e2e8f0', borderRadius: 10, overflow: 'hidden', marginBottom: 28 }}>
                  <div style={{
                    width: `${getProgressPct(selected.steps)}%`, height: '100%',
                    background: 'linear-gradient(90deg, #1a6fc4, #10b981)',
                    borderRadius: 10, transition: 'width .5s'
                  }} />
                </div>

                {/* Timeline */}
                <div className="approval-timeline">
                  {selected.steps.map((step) => {
                    const isActive = step.status === 'In Progress';
                    const isDone = step.status === 'Completed';
                    const isPending = step.status === 'Pending';
                    return (
                      <div key={step.stepNo} className="timeline-item">
                        <div className={`timeline-dot ${isDone ? 'done' : isActive ? 'active' : 'pending'}`}>
                          {isDone ? '✓' : step.stepNo}
                        </div>
                        <div className="timeline-content">
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                            <div>
                              <div className="timeline-title">{step.title}</div>
                              <div className="timeline-meta">
                                Assignee: <strong>{step.assignee}</strong>
                                {step.completedOn && ` · Completed: ${formatDate(step.completedOn)}`}
                                {' · '}<StatusBadge status={step.status} />
                              </div>
                            </div>
                            {isActive && (
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button className="btn btn-sm btn-success" onClick={() => openAction(step, 'approve')}>✅ Approve</button>
                                <button className="btn btn-sm btn-danger" onClick={() => openAction(step, 'reject')}>❌ Reject</button>
                              </div>
                            )}
                          </div>
                          {step.remarks && (
                            <div className="timeline-note">💬 {step.remarks}</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Modal */}
      {actionModal && actionStep && (
        <div className="modal-overlay" onClick={() => setActionModal(false)}>
          <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {actionType === 'approve' ? '✅ Approve Step' : '❌ Reject Step'}
              </div>
              <button className="modal-close" onClick={() => setActionModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{actionStep.title}</div>
                <div style={{ fontSize: 13, color: '#64748b' }}>Assignee: {actionStep.assignee}</div>
              </div>
              <div className="form-group">
                <label>Remarks <span className="required">*</span></label>
                <textarea
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  placeholder={actionType === 'approve' ? 'Add approval remarks...' : 'Add reason for rejection...'}
                  style={{ minHeight: 100 }}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-gray" onClick={() => setActionModal(false)}>Cancel</button>
              <button
                className={`btn ${actionType === 'approve' ? 'btn-success' : 'btn-danger'}`}
                onClick={submitAction}
                disabled={submitting}
              >
                {submitting ? '⏳ Processing...' : actionType === 'approve' ? '✅ Confirm Approve' : '❌ Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
