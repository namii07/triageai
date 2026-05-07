import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from '../components/shared/NotificationDropdown';
import { BarChart3, ClipboardList, LayoutDashboard, Search, LogOut, Shield } from 'lucide-react';
import './AdminLayout.css';

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/admin/dashboard',  label: 'Dashboard',   icon: LayoutDashboard },
    { path: '/admin/complaints', label: 'Complaints',  icon: ClipboardList },
    { path: '/admin/statistics', label: 'Analytics',   icon: BarChart3 },
    ...(user?.role === 'super_admin'
      ? [{ path: '/admin/audit', label: 'Audit Logs', icon: Search }]
      : [])
  ];

  const isActive = (path) => {
    if (path === '/admin/complaints') {
      return location.pathname.startsWith('/admin/complaints');
    }
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h2>TriageAI Admin</h2>
          <p className="admin-role">{user?.role === 'super_admin' ? 'Super Admin' : 'Department Admin'}</p>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            >
              <span className="nav-icon" aria-hidden="true">
                <item.icon size={18} />
              </span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <p className="user-name">{user?.name}</p>
            <p className="user-email">{user?.email}</p>
            {user?.department && user.department !== 'All' && (
              <p className="user-dept">{user.department}</p>
            )}
          </div>
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>
      <main className="admin-content">
        <div className="admin-topbar">
          <div className="topbar-left">
            <span className="topbar-greeting">
              <Shield size={16} /> {user?.name}
            </span>
          </div>
          <div className="topbar-right">
            <NotificationDropdown />
          </div>
        </div>
        <div className="admin-page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
