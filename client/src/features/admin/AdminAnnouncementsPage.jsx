import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  ErrorState,
  Input,
  StatusBadge,
  Table,
  Textarea,
  useToast,
} from '../../components/ui/index.js';
import { adminApi } from './admin.api.js';

export function AdminAnnouncementsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listAnnouncements();
      setItems(res?.data?.announcements || []);
    } catch (err) {
      setError(err?.message || 'Unable to load announcements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSubmitting(true);
    try {
      await adminApi.createAnnouncement({ title: title.trim(), body: body.trim(), isPublished: true });
      setTitle('');
      setBody('');
      showToast({ title: 'Announcement published', variant: 'success' });
      await loadAnnouncements();
    } catch (err) {
      showToast({ title: err?.message || 'Failed to publish announcement', variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <h1 className="sb-page-title">Platform Announcements</h1>
        <p className="sb-page-subtitle">Publish system updates and maintenance notices.</p>
      </div>

      <Card>
        <CardHeader title="Create Announcement" />
        <CardBody>
          <form onSubmit={handleCreate} style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <Input label="Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
            <Textarea label="Message" required value={body} onChange={(e) => setBody(e.target.value)} />
            <div>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Publishing...' : 'Publish Announcement'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {error ? (
        <ErrorState
          title="Announcements API unavailable"
          message={`${error} (Admin endpoints are awaiting backend integration.)`}
          onRetry={loadAnnouncements}
        />
      ) : (
        <Table
          loading={loading}
          data={items}
          columns={[
            { key: 'title', header: 'Title' },
            { key: 'body', header: 'Message' },
            {
              key: 'isPublished',
              header: 'Status',
              render: (a) => <StatusBadge status={a.isPublished ? 'APPROVED' : 'PENDING'} label={a.isPublished ? 'Published' : 'Draft'} />,
            },
          ]}
        />
      )}
    </div>
  );
}
