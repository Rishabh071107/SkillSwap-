import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  Dialog,
  ErrorState,
  Input,
  StatusBadge,
  Table,
  Textarea,
  useToast,
} from '../../components/ui/index.js';
import { adminApi } from './admin.api.js';

export function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banTarget, setBanTarget] = useState(null);
  const [banReason, setBanReason] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listUsers(query.trim() ? { q: query.trim() } : {});
      setUsers(res?.data?.users || []);
    } catch (err) {
      setError(err?.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleBan = async () => {
    if (!banTarget || !banReason.trim()) return;
    try {
      await adminApi.banUser(banTarget.id, banReason.trim());
      showToast({ title: `${banTarget.name} banned`, variant: 'info' });
      setBanTarget(null);
      setBanReason('');
      await loadUsers();
    } catch (err) {
      showToast({ title: err?.message || 'Ban failed', variant: 'error' });
    }
  };

  const handleUnban = async (user) => {
    try {
      await adminApi.unbanUser(user.id);
      showToast({ title: `${user.name} unbanned`, variant: 'success' });
      await loadUsers();
    } catch (err) {
      showToast({ title: err?.message || 'Unban failed', variant: 'error' });
    }
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <h1 className="sb-page-title">User Management</h1>
        <p className="sb-page-subtitle">Search accounts, inspect status, and enforce bans.</p>
      </div>

      <Card>
        <CardBody>
          <div style={{ display: 'flex', gap: 'var(--space-3)', maxWidth: 420 }}>
            <Input
              placeholder="Search by name or email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button variant="secondary" onClick={loadUsers}>Search</Button>
          </div>
        </CardBody>
      </Card>

      {error ? (
        <ErrorState
          title="Admin Users API unavailable"
          message={`${error} (Admin endpoints are awaiting backend integration.)`}
          onRetry={loadUsers}
        />
      ) : (
        <Table
          loading={loading}
          data={users}
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'email', header: 'Email' },
            { key: 'role', header: 'Role' },
            {
              key: 'status',
              header: 'Account Status',
              render: (u) => <StatusBadge status={u.isBanned ? 'BANNED' : 'ACTIVE'} />,
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (u) =>
                u.isBanned ? (
                  <Button size="sm" variant="secondary" onClick={() => handleUnban(u)}>
                    Unban
                  </Button>
                ) : (
                  <Button size="sm" variant="danger" onClick={() => setBanTarget(u)}>
                    Ban User
                  </Button>
                ),
            },
          ]}
        />
      )}

      <Dialog
        open={Boolean(banTarget)}
        title={`Ban ${banTarget?.name || 'User'}`}
        onClose={() => setBanTarget(null)}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setBanTarget(null)}>Cancel</Button>
            <Button variant="danger" size="sm" disabled={!banReason.trim()} onClick={handleBan}>Confirm Ban</Button>
          </>
        }
      >
        <Textarea
          label="Ban reason"
          required
          placeholder="Specify reason for account suspension..."
          value={banReason}
          onChange={(e) => setBanReason(e.target.value)}
        />
      </Dialog>
    </div>
  );
}
