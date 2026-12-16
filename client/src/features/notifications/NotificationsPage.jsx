import { useCallback, useEffect, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { Button, Card, CardBody, EmptyState, ErrorState, Spinner, useToast } from '../../components/ui/index.js';
import { notificationsApi } from './notifications.api.js';

export function NotificationsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await notificationsApi.list({ limit: 50 });
      setItems(res?.data?.notifications || []);
    } catch (err) {
      setError(err?.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await notificationsApi.markRead(id);
      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, readAt: n.readAt || new Date().toISOString() } : n))
      );
    } catch (err) {
      showToast({ title: err?.message || 'Failed to mark as read', variant: 'error' });
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
      showToast({ title: 'All notifications marked as read', variant: 'success' });
    } catch (err) {
      showToast({ title: err?.message || 'Failed to mark all as read', variant: 'error' });
    }
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className="sb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="sb-page-title">Notifications</h1>
          <p className="sb-page-subtitle">Swap updates, feedback alerts, and platform announcements.</p>
        </div>
        {items.length > 0 && (
          <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck size={15} aria-hidden="true" />
            Mark All Read
          </Button>
        )}
      </div>

      {loading ? (
        <Spinner label="Loading notifications..." />
      ) : error ? (
        <ErrorState
          title="Notifications API unavailable"
          message={`${error} (Notifications endpoints are awaiting backend integration.)`}
          onRetry={loadNotifications}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="No notifications to display."
        />
      ) : (
        <Card>
          <CardBody>
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {items.map((n) => (
                <div
                  key={n.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-control)',
                    border: '1px solid var(--border-default)',
                    backgroundColor: n.readAt ? 'transparent' : 'var(--color-primary-light)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--text-label)' }}>{n.title}</div>
                    <div style={{ fontSize: 'var(--text-body)', color: 'var(--color-text-secondary)' }}>
                      {n.message}
                    </div>
                  </div>
                  {!n.readAt && (
                    <Button variant="ghost" size="sm" onClick={() => handleMarkRead(n.id)}>
                      <Check size={14} aria-hidden="true" />
                      Mark read
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
