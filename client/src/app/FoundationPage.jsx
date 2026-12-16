import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Dialog,
  Spinner,
  useToast,
} from '../components/ui/index.js';
import { apiClient } from '../lib/apiClient.js';

export function FoundationPage() {
  const [health, setHealth] = useState({ status: 'loading', message: '' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const { showToast } = useToast();

  const checkHealth = async () => {
    setHealth({ status: 'loading', message: '' });
    try {
      const data = await apiClient.health();
      setHealth({
        status: 'ok',
        message: data?.message || 'SkillBridge API is running',
      });
    } catch (err) {
      setHealth({
        status: 'error',
        message: err?.message || 'Unable to reach API health endpoint',
      });
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <h1
          style={{
            fontSize: 'var(--text-page-title)',
            fontWeight: 600,
            marginBottom: 'var(--space-1)',
          }}
        >
          SkillBridge Foundation
        </h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Shared React + Vite shell, Odoo-inspired design tokens, and Express API connectivity check.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Backend API Health"
          subtitle="Verifies GET /api/health and CORS configuration"
        />
        <CardBody>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
              flexWrap: 'wrap',
            }}
          >
            <div>
              {health.status === 'loading' && <Spinner label="Checking API health..." />}
              {health.status === 'ok' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <Badge variant="success">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    Connected
                  </Badge>
                  <span>{health.message}</span>
                </div>
              )}
              {health.status === 'error' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <Badge variant="danger">
                    <AlertCircle size={14} aria-hidden="true" />
                    Offline
                  </Badge>
                  <span style={{ color: 'var(--color-text-secondary)' }}>{health.message}</span>
                </div>
              )}
            </div>

            <Button variant="secondary" size="sm" onClick={checkHealth}>
              <RefreshCw size={14} aria-hidden="true" />
              Re-check
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Design System & UI Primitives"
          subtitle="Centralized CSS tokens and shared components ready for Developer A & Developer B"
        />
        <CardBody>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            <Badge variant="primary">Primary #714B67</Badge>
            <Badge variant="success">Approved / Completed</Badge>
            <Badge variant="warning">Pending</Badge>
            <Badge variant="danger">Rejected / Banned</Badge>
            <Badge variant="info">In Progress</Badge>
            <Badge variant="neutral">Cancelled</Badge>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--space-3)',
              marginTop: 'var(--space-4)',
            }}
          >
            <Button
              variant="primary"
              onClick={() =>
                showToast({
                  title: 'Toast Foundation Ready',
                  description: 'Shared notification feedback is working.',
                  variant: 'success',
                })
              }
            >
              Test Toast
            </Button>
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              Test Dialog
            </Button>
          </div>
        </CardBody>
      </Card>

      <Dialog
        open={dialogOpen}
        title="Foundation Dialog"
        onClose={() => setDialogOpen(false)}
        footer={
          <Button variant="primary" size="sm" onClick={() => setDialogOpen(false)}>
            Close
          </Button>
        }
      >
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Accessible modal dialog primitive with Escape-key and backdrop dismissal.
        </p>
      </Dialog>
    </div>
  );
}
