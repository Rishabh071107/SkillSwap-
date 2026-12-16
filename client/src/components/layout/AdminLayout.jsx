import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ClipboardList,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Repeat,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { APP_NAME } from '../../lib/constants.js';
import { Avatar, Badge, Button } from '../ui/index.js';

const ADMIN_NAV = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/moderation', label: 'Skill Moderation', icon: ShieldCheck },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/swaps', label: 'Swap Monitoring', icon: Repeat },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/reports', label: 'Reports & CSV', icon: FileBarChart2 },
  { to: '/admin/audit-log', label: 'Audit Log', icon: ClipboardList },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="sb-workspace">
      <aside className={`sb-sidebar ${sidebarOpen ? 'sb-sidebar--open' : ''}`} aria-label="Admin navigation">
        <div className="sb-sidebar__header">
          <Link to="/admin" className="sb-brand">
            <ShieldCheck size={20} aria-hidden="true" />
            <span>{APP_NAME} Admin</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="sb-mobile-only"
            aria-label="Close admin navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </Button>
        </div>

        <nav className="sb-sidebar__nav">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sb-nav-link ${isActive ? 'sb-nav-link--active' : ''}`}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <NavLink
            to="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className="sb-nav-link"
            style={{ marginTop: 'var(--space-4)', borderTop: '1px solid var(--border-default)', paddingTop: 'var(--space-3)' }}
          >
            <ArrowLeft size={17} aria-hidden="true" />
            <span>Member View</span>
          </NavLink>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Button
              variant="ghost"
              size="sm"
              className="sb-mobile-only"
              aria-label="Open admin navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </Button>
            <Badge variant="primary">Administrator Console</Badge>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Avatar name={user?.name} src={user?.profile?.photoUrl} size={32} />
            <span className="sb-desktop-nav" style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>
              {user?.name}
            </span>
          </div>
        </header>

        <main className="sb-workspace__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
