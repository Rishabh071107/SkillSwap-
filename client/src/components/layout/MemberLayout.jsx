import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Repeat,
  Search,
  ShieldCheck,
  Star,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { NotificationBell } from '../../features/notifications/NotificationBell.jsx';
import { APP_NAME } from '../../lib/constants.js';
import { Avatar, Button } from '../ui/index.js';

const MEMBER_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/discover', label: 'Discover Skills', icon: Compass },
  { to: '/profile', label: 'My Profile', icon: UserRound },
  { to: '/skills', label: 'My Skills', icon: BookOpen },
  { to: '/swaps', label: 'Swap Requests', icon: Repeat },
  { to: '/feedback', label: 'Feedback', icon: Star },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

export function MemberLayout() {
  const { user, isAdmin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/discover?skill=${encodeURIComponent(q)}` : '/discover');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="sb-workspace">
      <aside className={`sb-sidebar ${sidebarOpen ? 'sb-sidebar--open' : ''}`} aria-label="Member navigation">
        <div className="sb-sidebar__header">
          <Link to="/dashboard" className="sb-brand">
            <Repeat size={20} aria-hidden="true" />
            <span>{APP_NAME}</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="sb-mobile-only"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </Button>
        </div>

        <nav className="sb-sidebar__nav">
          {MEMBER_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sb-nav-link ${isActive ? 'sb-nav-link--active' : ''}`}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className="sb-nav-link"
              style={{ marginTop: 'var(--space-4)', borderTop: '1px solid var(--border-default)', paddingTop: 'var(--space-3)' }}
            >
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Admin Console</span>
            </NavLink>
          )}
        </nav>

        <div className="sb-sidebar__footer">
          <Button variant="ghost" size="sm" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            Sign Out
          </Button>
        </div>
      </aside>

      <div className="sb-workspace__body">
        <header className="sb-workspace__topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flex: 1 }}>
            <Button
              variant="ghost"
              size="sm"
              className="sb-mobile-only"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </Button>
            <form onSubmit={handleSearchSubmit} style={{ position: 'relative', maxWidth: 360, width: '100%' }}>
              <Search
                size={15}
                aria-hidden="true"
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search skills (e.g. Photoshop, Excel)..."
                aria-label="Search skills"
                className="sb-input"
                style={{ height: 36, width: '100%', paddingLeft: 32 }}
              />
            </form>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <NotificationBell />
            <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-text-primary)' }}>
              <Avatar name={user?.name} src={user?.profile?.photoUrl} size={32} />
              <span className="sb-desktop-nav" style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>
                {user?.name}
              </span>
            </Link>
          </div>
        </header>

        <main className="sb-workspace__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
