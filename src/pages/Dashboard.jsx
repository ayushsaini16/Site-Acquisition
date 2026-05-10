import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi, requestsApi, leasesApi } from '../services/api';
import { StatCard, Spinner } from '../components/shared';
import { formatDate, formatINR } from '../utils/helpers';
import { StatusBadge } from '../components/shared';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentReqs, setRecentReqs] = useState([]);
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      dashboardApi.getStats(),
      requestsApi.getAll(),
      leasesApi.getAll(),
    ]).then(([s, reqs, ls]) => {
      setStats(s);
      setRecentReqs(reqs.slice(0, 5));
      setLeases(ls);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      {/* Page heading */}
      <div className="page-title-area">
        <div>
          <div className="page-title">Dashboard Overview</div>
          <div className="page-subtitle">Welcome back, Abhishek · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => navigate('/requests/new')}>
            ＋ New SA Request
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon="📋" label="Total Requests" value={stats.totalRequests} colorClass="blue" onClick={() => navigate('/requests')} />
        <StatCard icon="⏳" label="Pending" value={stats.pendingRequests} colorClass="yellow" change="+2" onClick={() => navigate('/requests')} />
        <StatCard icon="✅" label="Approved" value={stats.approvedRequests} colorClass="green" onClick={() => navigate('/requests')} />
        <StatCard icon="❌" label="Rejected" value={stats.rejectedRequests} colorClass="red" />
        <StatCard icon="📄" label="Active Leases" value={stats.activeLeases} colorClass="cyan" onClick={() => navigate('/leases')} />
        <StatCard icon="🔔" label="Renewal Due" value={stats.expiringLeases} colorClass="purple" onClick={() => navigate('/leases')} />
        <StatCard icon="👤" label="Landlords" value={stats.totalLandlords} colorClass="blue" onClick={() => navigate('/landlords')} />
        <StatCard icon="🏗️" label="Properties" value={stats.properties} colorClass="green" onClick={() => navigate('/properties')} />
      </div>

      {/* Two column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>

        {/* Recent requests */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📋 Recent SA Requests</div>
            <button className="btn btn-sm btn-secondary" onClick={() => navigate('/requests')}>View All</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Request No.</th>
                  <th>Site Name</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {recentReqs.map(r => (
                  <tr key={r.id} onClick={() => navigate(`/requests/${r.id}`)} style={{ cursor: 'pointer' }}>
                    <td><strong>{r.requestNo}</strong></td>
                    <td>{r.siteName}</td>
                    <td><span className="badge badge-gray">{r.requestType}</span></td>
                    <td><StatusBadge status={r.status} /></td>
                    <td><span className={`priority-${r.priority?.toLowerCase()}`}>● {r.priority}</span></td>
                    <td>{formatDate(r.dueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Lease status panel */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📄 Lease Status</div>
            <button className="btn btn-sm btn-secondary" onClick={() => navigate('/leases')}>View All</button>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 16px' }}>
            {leases.map(l => (
              <div key={l.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 2 }}>{l.siteName}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{l.landlordName}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{formatINR(l.rentAmount)}/mo</div>
                </div>
                <StatusBadge status={l.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom info row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, marginTop: 20 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>📊 Request Breakdown</div>
          {[
            { label: 'New Site', count: 3, color: '#1a6fc4' },
            { label: 'Renewal', count: 2, color: '#10b981' },
            { label: 'Modification', count: 1, color: '#f59e0b' },
          ].map(d => (
            <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 13, color: '#475569' }}>{d.label}</span>
              <span style={{ fontWeight: 700, fontSize: 14 }}>{d.count}</span>
              <div style={{ flex: 2, height: 6, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${(d.count / 6) * 100}%`, height: '100%', background: d.color, borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>🏆 Top Circles</div>
          {[
            { label: 'Maharashtra', count: 2 },
            { label: 'Delhi', count: 1 },
            { label: 'Karnataka', count: 1 },
            { label: 'Tamil Nadu', count: 1 },
            { label: 'Telangana', count: 1 },
          ].map((c, i) => (
            <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ width: 20, height: 20, borderRadius: 4, background: '#e8f1fb', color: '#1a6fc4', fontWeight: 700, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
              <span style={{ flex: 1, fontSize: 13, color: '#475569' }}>{c.label}</span>
              <span className="badge badge-info">{c.count}</span>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>🔔 Alerts & Reminders</div>
          {[
            { icon: '🔴', text: 'Lease LS-003 is Expired – Koramangala Tower', time: 'Overdue' },
            { icon: '🟡', text: 'T Nagar Junction lease renewal due in 30 days', time: '30 days' },
            { icon: '🔵', text: 'SAR-2025-001 awaiting Finance approval', time: 'Today' },
            { icon: '🟢', text: 'SAR-2025-003 approved – initiate lease', time: '2 days ago' },
          ].map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10, padding: '8px 10px', background: '#f8fafc', borderRadius: 6 }}>
              <span style={{ fontSize: 14 }}>{a.icon}</span>
              <div>
                <div style={{ fontSize: 12.5, color: '#334155', fontWeight: 500 }}>{a.text}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{a.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
