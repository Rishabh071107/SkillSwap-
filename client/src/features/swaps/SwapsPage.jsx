import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Columns3, List } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  Dialog,
  EmptyState,
  ErrorState,
  Select,
  Spinner,
  StatusBadge,
  Table,
  useToast,
} from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { swapsApi } from './swaps.api.js';

const KANBAN_COLUMNS = [
  { key: 'PENDING', title: 'Pending' },
  { key: 'ACCEPTED', title: 'Accepted' },
  { key: 'COMPLETED', title: 'Completed' },
];

export function SwapsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('kanban');
  const [direction, setDirection] = useState('all');
  const [statusFilter, setStatusFilter] = useState('');

  const [confirmAction, setConfirmAction] = useState(null);
  const [acting, setActing] = useState(false);

  const loadSwaps = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await swapsApi.list({
        direction,
        status: statusFilter || undefined,
        limit: 50,
      });
      setSwaps(res?.data?.swaps || []);
    } catch (err) {
      setError(err?.message || 'Unable to load swap requests.');
    } finally {
      setLoading(false);
    }
  }, [direction, statusFilter]);

  useEffect(() => {
    loadSwaps();
  }, [loadSwaps]);

  const executeAction = async () => {
    if (!confirmAction) return;
    const { type, swap } = confirmAction;
    setActing(true);
    try {
      if (type === 'accept') await swapsApi.accept(swap.id);
      if (type === 'reject') await swapsApi.reject(swap.id);
      if (type === 'withdraw') await swapsApi.withdraw(swap.id);
      if (type === 'complete') await swapsApi.confirmCompletion(swap.id);
      showToast({ title: 'Swap updated', variant: 'success' });
      setConfirmAction(null);
      await loadSwaps();
    } catch (err) {
      showToast({
        title: err?.status === 409 ? 'Workflow conflict' : 'Action failed',
        description: err?.message,
        variant: 'error',
      });
    } finally {
      setActing(false);
    }
  };

  const renderActions = (swap) => {
    const isRecipient = swap.recipientId === user?.id;
    const isRequester = swap.requesterId === user?.id;

    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)' }}>
        <Link to={`/swaps/${swap.id}`} className="sb-btn sb-btn--secondary sb-btn--sm" style={{ textDecoration: 'none' }}>
          Details
        </Link>
        {swap.status === 'PENDING' && isRecipient && (
          <>
            <Button size="sm" variant="primary" onClick={() => setConfirmAction({ type: 'accept', swap })}>
              Accept
            </Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmAction({ type: 'reject', swap })}>
              Reject
            </Button>
          </>
        )}
        {swap.status === 'PENDING' && isRequester && (
          <Button size="sm" variant="outline" onClick={() => setConfirmAction({ type: 'withdraw', swap })}>
            Withdraw
          </Button>
        )}
        {swap.status === 'ACCEPTED' && (
          <Button size="sm" variant="primary" onClick={() => setConfirmAction({ type: 'complete', swap })}>
            Confirm Complete
          </Button>
        )}
      </div>
    );
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className="sb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="sb-page-title">Swap Requests</h1>
          <p className="sb-page-subtitle">
            Track incoming, outgoing, active, and completed skill exchanges.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <Button
            variant={viewMode === 'kanban' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('kanban')}
          >
            <Columns3 size={15} aria-hidden="true" />
            Kanban
          </Button>
          <Button
            variant={viewMode === 'list' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List size={15} aria-hidden="true" />
            List
          </Button>
        </div>
      </div>

      <Card>
        <CardBody>
          <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
            <div style={{ minWidth: 180 }}>
              <Select label="Direction" value={direction} onChange={(e) => setDirection(e.target.value)}>
                <option value="all">All Swaps</option>
                <option value="incoming">Incoming</option>
                <option value="outgoing">Outgoing</option>
              </Select>
            </div>
            <div style={{ minWidth: 180 }}>
              <Select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="COMPLETED">Completed</option>
                <option value="REJECTED">Rejected</option>
                <option value="CANCELLED">Cancelled</option>
              </Select>
            </div>
          </div>
        </CardBody>
      </Card>

      {loading ? (
        <div style={{ padding: 'var(--space-8)', display: 'flex', justifyContent: 'center' }}>
          <Spinner label="Loading swap requests..." />
        </div>
      ) : error ? (
        <ErrorState
          title="Swaps API unavailable"
          message={`${error} (Note: /api/v1/swaps backend endpoints are pending backend integration.)`}
          onRetry={loadSwaps}
        />
      ) : swaps.length === 0 ? (
        <EmptyState
          title="No swap requests found"
          description="Discover members and propose a reciprocal skill swap to get started."
          action={
            <Link to="/discover" className="sb-btn sb-btn--primary sb-btn--sm" style={{ textDecoration: 'none' }}>
              Discover Members
            </Link>
          }
        />
      ) : viewMode === 'kanban' ? (
        <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
          <div className="sb-kanban">
            {KANBAN_COLUMNS.map((col) => {
              const colItems = swaps.filter((s) => s.status === col.key);
              return (
                <div key={col.key} className="sb-kanban__col">
                  <div className="sb-kanban__header">
                    <span>{col.title}</span>
                    <Badge variant="neutral" className="tabular-nums">{colItems.length}</Badge>
                  </div>
                  {colItems.length === 0 ? (
                    <div style={{ fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)', padding: 'var(--space-2)' }}>
                      No {col.title.toLowerCase()} swaps.
                    </div>
                  ) : (
                    colItems.map((swap) => {
                      const other = swap.requesterId === user?.id ? swap.recipient : swap.requester;
                      return (
                        <Card key={swap.id}>
                          <CardBody>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                              <strong>{other?.name || 'Member'}</strong>
                              <StatusBadge status={swap.status} />
                            </div>
                            <div style={{ fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)', marginTop: 6 }}>
                              Teach: <strong>{swap.offeredSkill?.name}</strong> · Learn: <strong>{swap.wantedSkill?.name}</strong>
                            </div>
                            <div style={{ marginTop: 'var(--space-3)' }}>{renderActions(swap)}</div>
                          </CardBody>
                        </Card>
                      );
                    })
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <Table
          data={swaps}
          columns={[
            {
              key: 'participant',
              header: 'Participant',
              render: (s) => (s.requesterId === user?.id ? s.recipient?.name : s.requester?.name) || '—',
            },
            {
              key: 'exchange',
              header: 'Skills Exchanged',
              render: (s) => `${s.offeredSkill?.name || '—'} ↔ ${s.wantedSkill?.name || '—'}`,
            },
            {
              key: 'status',
              header: 'Status',
              render: (s) => <StatusBadge status={s.status} />,
            },
            {
              key: 'createdAt',
              header: 'Date',
              render: (s) => (s.createdAt ? new Date(s.createdAt).toLocaleDateString() : '—'),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (s) => renderActions(s),
            },
          ]}
        />
      )}

      <Dialog
        open={Boolean(confirmAction)}
        title="Confirm Swap Action"
        onClose={() => setConfirmAction(null)}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setConfirmAction(null)}>
              Cancel
            </Button>
            <Button
              variant={confirmAction?.type === 'reject' ? 'danger' : 'primary'}
              size="sm"
              onClick={executeAction}
              disabled={acting}
            >
              {acting ? 'Processing...' : 'Confirm'}
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Are you sure you want to <strong>{confirmAction?.type}</strong> this swap request?
        </p>
      </Dialog>
    </div>
  );
}
