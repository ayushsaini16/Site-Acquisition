import { NavLink } from 'react-router-dom';
import { 
  Monitor, 
  RadioTower, 
  Users, 
  ClipboardList, 
  FileText, 
  Settings, 
  Settings2, 
  LogOut,
  Database
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/master-data', label: 'Master Data Configuration', icon: Database },
  { path: '/properties', label: 'Sites', icon: RadioTower },
  { path: '/landlords', label: 'Landlord Mgmt', icon: Users },
  { path: '/requests', label: 'Requests', icon: ClipboardList },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      {/* Logo representing the image provided */}
      <div className="sidebar-logo">
        <svg width="45" height="45" viewBox="0 0 100 100">
          {/* Blue top left curve */}
          <path d="M 20 20 Q 50 10 80 20 L 80 50 L 50 20 Z" fill="#1a365d" />
          {/* Green right curve */}
          <path d="M 80 20 L 80 80 Q 70 50 50 20" fill="#117d7b" />
          {/* IZ text in the middle */}
          <text x="30" y="70" fontFamily="sans-serif" fontSize="36" fontWeight="bold" fill="#1a365d">I</text>
          <text x="45" y="70" fontFamily="sans-serif" fontSize="36" fontWeight="bold" fill="#117d7b">Z</text>
        </svg>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            {/* The icons in the screenshot are two-toned, we use stroke coloring via CSS */}
            <span className="icon">
              <item.icon />
            </span>
            <span className="label">{item.label}</span>
          </NavLink>
        ))}

        {/* Settings has a tiny caret down in the design, but Settings2 covers it */}
      </nav>

      {/* Log out footer */}
      <div style={{ padding: '20px 0', width: '100%', marginTop: 'auto' }}>
        <button className="nav-item">
          <span className="icon">
            <LogOut />
          </span>
          <span className="label">Log out</span>
        </button>
      </div>
    </aside>
  );
}
