import { useCallback, useEffect, useState } from 'react';
import { ErrorState, Table } from '../../components/ui/index.js';
import { adminApi } from './admin.api.js';

export function AdminAuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getDashboard();
      setLogs(res?.data?.recentAuditLogs || []);
    } catch (err) {
      setError(err?.message || 'Unable to load audit log.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <h1 className="sb-page-title">Audit Log</h1>
        <p className="sb-page-subtitle">Chronological record of administrative interventions.</p>
      </div>

      {error ? (
        <ErrorState
          title="Audit Log API unavailable"
          message={`${error} (Admin endpoints are awaiting backend integration.)`}
          onRetry={loadLogs}
        />
      ) : (
        <Table
          loading={loading}
          data={logs}
          emptyTitle="No audit entries recorded"
          columns={[
            { key: 'action', header: 'Action' },
            { key: 'targetType', header: 'Target Type' },
            { key: 'targetId', header: 'Target ID' },
            {
              key: 'createdAt',
              header: 'Timestamp',
              render: (l) => (l.createdAt ? new Date(l.createdAt).toLocaleString() : '—'),
            },
          ]}
        />
      )}
    </div>
  );
}
