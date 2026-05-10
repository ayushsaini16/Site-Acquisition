import { useState, useEffect } from 'react';
import { dashboardApi } from '../services/api';
import { StatCard, Spinner } from '../components/shared';

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.getStats().then(s => setStats(s)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="page-title-area">
        <div>
          <div className="page-title">Analytics & Reports</div>
          <div className="page-subtitle">Site Acquisition Performance Metrics and Exportable Reports</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary">📅 Last 30 Days</button>
          <button className="btn btn-primary">⬇️ Export Full Report</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) minmax(200px, 1fr) 2fr', gap: 24, marginBottom: 24 }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#64748b', textTransform: 'uppercase', marginBottom: 16 }}>Acquisition Funnel</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Total Requests', val: stats.totalRequests, color: '#e2e8f0', p: '100%' },
              { label: 'Feasibility Approved', val: stats.totalRequests - 1, color: '#bfdbfe', p: '85%' },
              { label: 'Negotiation Done', val: stats.totalRequests - 3, color: '#93c5fd', p: '60%' },
              { label: 'Lease Registered', val: stats.activeLeases, color: '#3b82f6', p: '45%' },
            ].map((f, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: '#475569', fontWeight: 500 }}>{f.label}</span>
                  <span style={{ fontWeight: 700 }}>{f.val}</span>
                </div>
                <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ width: f.p, height: '100%', background: f.color, borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#64748b', textTransform: 'uppercase', marginBottom: 16 }}>Lease Expiry Forecast</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Next 30 Days', val: stats.expiringLeases, color: '#ef4444' },
              { label: '30-90 Days', val: 2, color: '#f59e0b' },
              { label: '90-180 Days', val: 4, color: '#10b981' },
            ].map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 8, background: `${f.color}15`, color: f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18 }}>
                  {f.val}
                </div>
                <div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>{f.label}</div>
                  <div style={{ fontSize: 12, fontWeight: 500 }}>Renewal actions needed</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">📉 Average TAT (Turn Around Time) by Circle</div>
          </div>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0' }}>
            {/* Visual representation of TAT chart */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, height: 180 }}>
              {[
                { label: 'MH', val: 45, max: 60 },
                { label: 'DL', val: 32, max: 60 },
                { label: 'KA', val: 55, max: 60 },
                { label: 'TN', val: 28, max: 60 },
                { label: 'TS', val: 38, max: 60 },
              ].map(b => (
                <div key={b.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>{b.val}d</div>
                  <div style={{ width: 40, height: (b.val / b.max) * 150, background: b.val > 45 ? '#ef4444' : '#1a6fc4', borderRadius: '4px 4px 0 0', opacity: 0.9, transition: 'height .3s' }} />
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>{b.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">📊 Available Standard Reports</div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Description</th>
                <th>Frequency</th>
                <th>Format</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Site Acquisition Tracking', desc: 'Detailed status of all pending SA requests including current stage and assignee.', freq: 'Daily', fmt: 'XLSX, PDF' },
                { name: 'Lease Renewal Master', desc: 'List of all active leases with upcoming expiry dates within 180 days.', freq: 'Weekly', fmt: 'XLSX, CSV' },
                { name: 'Rent Payment Register', desc: 'Monthly rent obligations, payment history, and expected escalations.', freq: 'Monthly', fmt: 'XLSX' },
                { name: 'Approval Bottleneck Analysis', desc: 'Average time taken at each approval step to identify process delays.', freq: 'Monthly', fmt: 'PDF' },
                { name: 'Landlord Master Data', desc: 'Consolidated view of all landlord KYC, banking, and contact information.', freq: 'Ad-hoc', fmt: 'XLSX' },
              ].map(r => (
                <tr key={r.name}>
                  <td style={{ fontWeight: 600, color: '#1a6fc4' }}>{r.name}</td>
                  <td style={{ fontSize: 13, color: '#64748b', maxWidth: 300 }}>{r.desc}</td>
                  <td><span className="badge badge-gray">{r.freq}</span></td>
                  <td style={{ fontSize: 12 }}>{r.fmt}</td>
                  <td>
                    <button className="btn btn-sm btn-secondary">Run Report</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
