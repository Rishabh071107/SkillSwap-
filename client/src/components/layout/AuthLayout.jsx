import { Link, Outlet } from 'react-router-dom';
import { BookOpen, Repeat, ShieldCheck, Users } from 'lucide-react';
import { APP_NAME } from '../../lib/constants.js';

export function AuthLayout() {
  return (
    <div className="sb-auth-shell">
      <aside className="sb-auth-brand">
        <div>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#fff', fontWeight: 600, fontSize: '1.25rem' }}>
            <Repeat size={24} aria-hidden="true" />
            <span>{APP_NAME}</span>
          </Link>
          <h1 style={{ marginTop: 'var(--space-8)', fontSize: '1.75rem', fontWeight: 600, lineHeight: 1.25 }}>
            Exchange practical skills with accountable peers.
          </h1>
          <p style={{ marginTop: 'var(--space-3)', opacity: 0.9, maxWidth: 420 }}>
            List what you can teach, discover members who complement your learning goals, and track every swap from request to feedback.
          </p>
        </div>

        <div style={{ display: 'grid', gap: 'var(--space-3)', marginTop: 'var(--space-8)', fontSize: 'var(--text-label)', opacity: 0.92 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BookOpen size={18} aria-hidden="true" />
            <span>Structured offered & wanted skill profiles</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Users size={18} aria-hidden="true" />
            <span>Reciprocal swap workflows with mutual confirmation</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={18} aria-hidden="true" />
            <span>Moderated skill catalog & verified completion feedback</span>
          </div>
        </div>
      </aside>

      <main className="sb-auth-form-wrap">
        <div className="sb-auth-card">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
