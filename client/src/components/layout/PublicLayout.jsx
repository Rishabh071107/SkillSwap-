import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Compass, LogOut, Repeat, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { APP_NAME } from '../../lib/constants.js';
import { Button } from '../ui/index.js';

export function PublicLayout() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="sb-shell">
      <header className="sb-topbar">
        <div className="sb-topbar__inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)' }}>
            <Link to="/" className="sb-brand">
              <Repeat size={20} aria-hidden="true" />
              <span>{APP_NAME}</span>
            </Link>
            <nav className="sb-nav-links sb-desktop-nav" aria-label="Public navigation">
              <NavLink
                to="/discover"
                className={({ isActive }) => `sb-nav-link ${isActive ? 'sb-nav-link--active' : ''}`}
              >
                <Compass size={16} aria-hidden="true" />
                Discover Skills
              </NavLink>
            </nav>
          </div>

          <div className="sb-nav-links">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link to="/admin" className="sb-nav-link">
                    <ShieldCheck size={16} aria-hidden="true" />
                    Admin
                  </Link>
                )}
                <Link to="/dashboard" className="sb-nav-link">
                  <UserRound size={16} aria-hidden="true" />
                  {user?.name || 'Dashboard'}
                </Link>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  <LogOut size={14} aria-hidden="true" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className="sb-nav-link">
                  Sign In
                </Link>
                <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                  Create Account
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="sb-main">
        <Outlet />
      </main>

      <footer className="sb-footer">
        {APP_NAME} · Odoo Hackathon Problem Statement 1 · Enterprise Skill Swap Platform
      </footer>
    </div>
  );
}
