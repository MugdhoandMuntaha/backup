import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  FaUser, FaProjectDiagram, FaCogs, FaShareAlt,
  FaEnvelope, FaSignOutAlt, FaHome, FaBars, FaTimes
} from 'react-icons/fa';
import { supabase } from '../../supabaseClient';

const navItems = [
  { path: '/admin/profile', label: 'Profile', icon: <FaUser /> },
  { path: '/admin/projects', label: 'Projects', icon: <FaProjectDiagram /> },
  { path: '/admin/skills', label: 'Skills', icon: <FaCogs /> },
  { path: '/admin/social', label: 'Social Links', icon: <FaShareAlt /> },
  { path: '/admin/contact', label: 'Contact Info', icon: <FaEnvelope /> }
];

export default function AdminLayout({ portfolioData, updateSection, refreshData }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
      if (!session) {
        navigate('/admin');
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        navigate('/admin');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin');
  };

  if (loading) return <div style={{ color: 'white', padding: 40 }}>Loading admin panel...</div>;
  if (!session) return null;

  return (
    <div className="admin-layout">
      <button
        className="admin-sidebar-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <FaTimes /> : <FaBars />}
      </button>

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <h3 className="gradient-text">&lt;J /&gt;</h3>
          <p>Portfolio Admin</p>
        </div>

        <nav className="admin-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <a href="/" className="admin-nav-item">
            <FaHome /> View Portfolio
          </a>
          <button className="admin-nav-item" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet context={{ portfolioData, updateSection, refreshData }} />
      </main>
    </div>
  );
}
