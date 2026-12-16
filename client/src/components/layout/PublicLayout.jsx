import { Link, Outlet } from 'react-router-dom';
import { Repeat } from 'lucide-react';
import { APP_NAME } from '../../lib/constants.js';

export function PublicLayout() {
  return (
    <div className="sb-shell">
      <header className="sb-topbar">
        <div className="sb-topbar__inner">
          <Link to="/" className="sb-brand">
            <Repeat size={20} aria-hidden="true" />
            <span>{APP_NAME}</span>
          </Link>
          <span
            style={{
              fontSize: 'var(--text-helper)',
              color: 'var(--color-text-secondary)',
            }}
          >
            Phase 0 · Project Foundation
          </span>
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
