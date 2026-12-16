import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody, ErrorState, Spinner } from '../../components/ui/index.js';
import { adminApi } from './admin.api.js';

export function AdminDashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getDashboard();
      setMetrics(res?.data || null);
    } catch (err) {
      setError(err?.message || 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <Spinner label="Loading admin metrics..." />;

  if (error) {
    return (
      <ErrorState
        title="Admin Dashboard API unavailable"
        message={`${error} (Admin endpoints are awaiting backend integration.)`}
        onRetry={loadDashboard}
      />
    );
  }

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <h1 className="sb-page-title">Admin Overview</h1>
        <p className="sb-page-subtitle">Platform health, moderation queue, and swap metrics.</p>
      </div>

      <div className="sb-grid-4">
        <Card><CardBody><div style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>Total Users</div><div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 600 }}>{metrics?.totalUsers ?? 0}</div></CardBody></Card>
        <Card><CardBody><div style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>Pending Moderation</div><div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 600 }}>{metrics?.pendingSkills ?? 0}</div><Link to="/admin/moderation" style={{ fontSize: 'var(--text-helper)' }}>Review queue</Link></CardBody></Card>
        <Card><CardBody><div style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>Active Swaps</div><div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 600 }}>{metrics?.acceptedSwaps ?? 0}</div></CardBody></Card>
        <Card><CardBody><div style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>Completed Swaps</div><div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 600 }}>{metrics?.completedSwaps ?? 0}</div></CardBody></Card>
      </div>
    </div>
  );
}
