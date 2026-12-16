import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  ErrorState,
  StatusBadge,
  Table,
  Textarea,
  useToast,
} from '../../components/ui/index.js';
import { adminApi } from './admin.api.js';

export function AdminModerationPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState('');

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getModerationQueue();
      setItems(res?.data?.items || []);
    } catch (err) {
      setError(err?.message || 'Unable to load moderation queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleApprove = async (id) => {
    try {
      await adminApi.approveSkill(id);
      showToast({ title: 'Skill approved', variant: 'success' });
      await loadQueue();
    } catch (err) {
      showToast({ title: err?.message || 'Approval failed', variant: 'error' });
    }
  };

  const handleReject = async () => {
    if (!rejectTarget || !reason.trim()) return;
    try {
      await adminApi.rejectSkill(rejectTarget.id, reason.trim());
      showToast({ title: 'Skill rejected', variant: 'info' });
      setRejectTarget(null);
      setReason('');
      await loadQueue();
    } catch (err) {
      showToast({ title: err?.message || 'Rejection failed', variant: 'error' });
    }
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <h1 className="sb-page-title">Skill Moderation</h1>
        <p className="sb-page-subtitle">Review and approve or reject member skill descriptions.</p>
      </div>

      {error ? (
        <ErrorState
          title="Moderation API unavailable"
          message={`${error} (Admin endpoints are awaiting backend integration.)`}
          onRetry={loadQueue}
        />
      ) : (
        <Table
          loading={loading}
          data={items}
          emptyTitle="Moderation queue is clear"
          columns={[
            { key: 'member', header: 'Member', render: (r) => r.user?.name || '—' },
            { key: 'skill', header: 'Skill', render: (r) => r.skill?.name || '—' },
            { key: 'type', header: 'Type', render: (r) => <StatusBadge status={r.type} /> },
            { key: 'description', header: 'Description', render: (r) => r.description || '—' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.moderationStatus} /> },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div style={{ display: 'flex', gap: 6 }}>
                  <Button size="sm" variant="primary" onClick={() => handleApprove(r.id)}>
                    Approve
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setRejectTarget(r)}>
                    Reject
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}

      <Dialog
        open={Boolean(rejectTarget)}
        title="Reject Skill Entry"
        onClose={() => setRejectTarget(null)}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button variant="danger" size="sm" disabled={!reason.trim()} onClick={handleReject}>Confirm Reject</Button>
          </>
        }
      >
        <Textarea
          label="Rejection reason"
          required
          placeholder="Explain why this skill description violates guidelines..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </Dialog>
    </div>
  );
}
