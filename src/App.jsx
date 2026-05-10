import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import { Toaster } from 'react-hot-toast';

// Pages
import Requests from './pages/Requests';
import NewRequest from './pages/NewRequest';
import SiteDetail from './pages/SiteDetail';
import CaptureCandidate from './pages/CaptureCandidate';
import RequestDetail from './pages/RequestDetail';
import Properties from './pages/Properties';
import Leases from './pages/Leases';
import Landlords from './pages/Landlords';
import Approvals from './pages/Approvals';
import Documents from './pages/Documents';
import MasterData from './pages/MasterData/MasterData';

import { Bell, Grid } from 'lucide-react';

function MainLayout() {
  const location = useLocation();
  const path = location.pathname;

  // Determine current page title
  const title = path.startsWith('/master-data') ? 'Master Data' :
                path === '/requests' ? 'Requests' : 
                path === '/properties' ? 'Sites' : 
                path === '/' ? 'Dashboard' : '';

  return (
    <div className="app-layout">
      {/* Dynamic Sidebar routing */}
      <Sidebar activePage={path} />

      {/* Main viewport */}
      <div className="main-wrapper">
        <header className="top-header" style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 25px' }}>
          <div className="header-left">
            <h1 style={{ fontSize: 20, fontWeight: 500, color: '#1a365d' }}>{title}</h1>
          </div>
          <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <span style={{ cursor: 'pointer', position: 'relative', color: '#475569' }}>
              <Bell size={20} strokeWidth={1.5} />
            </span>
            <span style={{ cursor: 'pointer', color: '#475569' }}>
              <Grid size={20} strokeWidth={1.5} />
            </span>
            <div style={{ marginLeft: 5, cursor: 'pointer' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e2e8f0', overflow: 'hidden' }}>
                {/* Simulated Avatar */}
                <svg viewBox="0 0 36 36" fill="none" role="img" xmlns="http://www.w3.org/2000/svg" width="32" height="32">
                  <path d="M18 16c3.314 0 6-2.686 6-6s-2.686-6-6-6-6 2.686-6 6 2.686 6 6 6zM8 30v-2c0-3.314 2.686-6 6-6h8c3.314 0 6 2.686 6 6v2" fill="#94a3b8"/>
                </svg>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable page content */}
        <main className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/requests" replace />} />
            
            <Route path="/master-data/*" element={<MasterData />} />
            
            <Route path="/requests" element={<Requests />} />
            <Route path="/requests/new" element={<NewRequest />} />
            <Route path="/requests/:id" element={<SiteDetail />} />
            <Route path="/requests/:id/capture" element={<CaptureCandidate />} />
            <Route path="/requests/:id/edit" element={<NewRequest />} />
            
            <Route path="/properties" element={<Properties />} />
            
            <Route path="/leases" element={<Leases />} />
            <Route path="/landlords" element={<Landlords />} />
            
            <Route path="/approvals" element={<Approvals />} />
            <Route path="/documents" element={<Documents />} />
            
            {/* Fallback */}
            <Route path="*" element={
              <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
                <h2>404 - Page Not Found</h2>
                <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => window.history.back()}>Go Back</button>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <MainLayout />
    </BrowserRouter>
  );
}

export default App;
