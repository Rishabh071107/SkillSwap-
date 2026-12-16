import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button, Card, CardBody, CardHeader, useToast } from '../../components/ui/index.js';
import { adminApi } from './admin.api.js';

const REPORTS = [
  { key: 'activity', title: 'User Activity Report', desc: 'Member signups, profile visibility, and account status.' },
  { key: 'feedback', title: 'Feedback Logs', desc: 'Completed swap ratings and written review records.' },
  { key: 'swaps', title: 'Swap Statistics', desc: 'Swap counts by status, participants, and timestamps.' },
];

export function AdminReportsPage() {
  const { showToast } = useToast();
  const [downloading, setDownloading] = useState('');

  const handleExport = async (key) => {
    setDownloading(key);
    try {
      await adminApi.downloadCsvReport(key);
      showToast({ title: `Exported ${key}.csv`, variant: 'success' });
    } catch (err) {
      showToast({ title: err?.message || 'CSV export failed', variant: 'error' });
    } finally {
      setDownloading('');
    }
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <h1 className="sb-page-title">Reports & CSV Exports</h1>
        <p className="sb-page-subtitle">Download server-generated CSV reports for platform auditing.</p>
      </div>

      <div className="sb-grid-3">
        {REPORTS.map((r) => (
          <Card key={r.key}>
            <CardHeader title={r.title} />
            <CardBody>
              <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
                {r.desc}
              </p>
              <Button
                variant="secondary"
                size="sm"
                disabled={downloading === r.key}
                onClick={() => handleExport(r.key)}
              >
                <Download size={14} aria-hidden="true" />
                {downloading === r.key ? 'Exporting...' : 'Download CSV'}
              </Button>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
