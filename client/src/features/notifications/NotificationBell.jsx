import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '../../components/ui/index.js';
import { notificationsApi } from './notifications.api.js';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState([]);
  const [unavailable, setUnavailable] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const [countRes, listRes] = await Promise.all([
        notificationsApi.unreadCount(),
        notificationsApi.list({ limit: 5 }),
      ]);
      setUnreadCount(countRes?.data?.count ?? 0);
      setItems(listRes?.data?.notifications || []);
      setUnavailable(false);
    } catch {
      setUnavailable(true);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 60000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  const handleMarkAll = async () => {
    try {
      await notificationsApi.markAllRead();
      setUnreadCount(0);
      setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
    } catch {
      // Handled gracefully
    }
  };

  return (
    <div className="sb-notif-wrap">
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell size={18} />
        {unreadCount > 0 && <span className="sb-notif-badge tabular-nums">{unreadCount}</span>}
      </Button>

      {open && (
        <div className="sb-notif-dropdown" role="region" aria-label="Recent notifications">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 'var(--space-3) var(--space-4)',
              borderBottom: '1px solid var(--border-default)',
            }}
          >
            <strong style={{ fontSize: 'var(--text-label)' }}>Notifications</strong>
            {items.length > 0 && (
              <Button variant="ghost" size="sm" onClick={handleMarkAll}>
                <CheckCheck size={14} />
                Mark all read
              </Button>
            )}
          </div>

          <div style={{ maxHeight: 280, overflowY: 'auto' }}>
            {unavailable ? (
              <div style={{ padding: 'var(--space-4)', fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)' }}>
                Notifications endpoint is awaiting backend integration.
              </div>
            ) : items.length === 0 ? (
              <div style={{ padding: 'var(--space-4)', fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)' }}>
                No recent notifications.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: 'var(--space-3) var(--space-4)',
                    borderBottom: '1px solid var(--border-default)',
                    backgroundColor: item.readAt ? 'transparent' : 'var(--color-primary-light)',
                  }}
                >
                  <div style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>{item.title}</div>
                  <div style={{ fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)' }}>
                    {item.message}
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ padding: 'var(--space-2) var(--space-4)', textAlign: 'center', borderTop: '1px solid var(--border-default)' }}>
            <Link to="/notifications" onClick={() => setOpen(false)} style={{ fontSize: 'var(--text-helper)', fontWeight: 500 }}>
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
