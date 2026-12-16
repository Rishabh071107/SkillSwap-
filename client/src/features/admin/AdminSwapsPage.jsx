import { useCallback, useEffect, useState } from 'react';
import { Card, CardBody, ErrorState, Select, StatusBadge, Table } from '../../components/ui/index.js';
import { adminApi } from './admin.api.js';

export function AdminSwapsPage() {
  const [swaps, setSwaps] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSwaps = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listSwaps(status ? { status } : {});
      setSwaps(res?.data?.swaps || []);
    } catch (err) {
      setError(err?.message || 'Unable to load swap monitoring data.');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadSwaps();
  }, [loadSwaps]);

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <h1 className="sb-page-title">Swap Monitoring</h1>
        <p className="sb-page-subtitle">Read-only oversight of all platform swap requests.</p>
      </div>

      <Card>
        <CardBody>
          <div style={{ maxWidth: 240 }}>
            <Select label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="COMPLETED">Completed</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </Select>
          </div>
        </CardBody>
      </Card>

      {error ? (
        <ErrorState
          title="Admin Swaps API unavailable"
          message={`${error} (Admin endpoints are awaiting backend integration.)`}
          onRetry={loadSwaps}
        />
      ) : (
        <Table
          loading={loading}
          data={swaps}
          columns={[
            { key: 'requester', header: 'Requester', render: (s) => s.requester?.name || '—' },
            { key: 'recipient', header: 'Recipient', render: (s) => s.recipient?.name || '—' },
            { key: 'skills', header: 'Exchange', render: (s) => `${s.offeredSkill?.name || '—'} ↔ ${s.wantedSkill?.name || '—'}` },
            { key: 'status', header: 'Status', render: (s) => <StatusBadge status={s.status} /> },
          ]}
        />
      )}
    </div>
  );
}
