import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  ErrorState,
  Spinner,
  StatusBadge,
  useToast,
} from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { FeedbackForm } from '../feedback/FeedbackForm.jsx';
import { swapsApi } from './swaps.api.js';

export function SwapDetailPage() {
  const { swapId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [swap, setSwap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acting, setActing] = useState(false);

  const loadSwap = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await swapsApi.getById(swapId);
      setSwap(res?.data?.swap || null);
    } catch (err) {
      setError(err?.message || 'Unable to load swap details.');
    } finally {
      setLoading(false);
    }
  }, [swapId]);

  useEffect(() => {
    loadSwap();
  }, [loadSwap]);

  const handleTransition = async (fn) => {
    setActing(true);
    try {
      await fn(swap.id);
      showToast({ title: 'Swap updated', variant: 'success' });
      await loadSwap();
    } catch (err) {
      showToast({ title: err?.message || 'Action failed', variant: 'error' });
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-8)', display: 'flex', justifyContent: 'center' }}>
        <Spinner label="Loading swap details..." />
      </div>
    );
  }

  if (error || !swap) {
    return <ErrorState title="Swap details unavailable" message={error} onRetry={loadSwap} />;
  }

  const isRecipient = swap.recipientId === user?.id;
  const isRequester = swap.requesterId === user?.id;
  const otherUserId = isRequester ? swap.recipientId : swap.requesterId;

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <Link to="/swaps" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-label)' }}>
          <ArrowLeft size={14} /> Back to Swaps
        </Link>
      </div>

      <Card>
        <CardHeader title="Swap Exchange Details" />
        <CardBody>
          <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <strong>Status:</strong> <StatusBadge status={swap.status} />
            </div>
            <div>
              <strong>Requester:</strong> {swap.requester?.name} · <strong>Recipient:</strong> {swap.recipient?.name}
            </div>
            <div>
              <strong>Offered Skill:</strong> {swap.offeredSkill?.name} · <strong>Wanted Skill:</strong> {swap.wantedSkill?.name}
            </div>
            {swap.proposedAvailability && (
              <div>
                <strong>Proposed Availability:</strong> {swap.proposedAvailability}
              </div>
            )}
            {swap.message && (
              <div>
                <strong>Message:</strong> {swap.message}
              </div>
            )}

            <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              {swap.status === 'PENDING' && isRecipient && (
                <>
                  <Button variant="primary" size="sm" disabled={acting} onClick={() => handleTransition(swapsApi.accept)}>
                    Accept
                  </Button>
                  <Button variant="danger" size="sm" disabled={acting} onClick={() => handleTransition(swapsApi.reject)}>
                    Reject
                  </Button>
                </>
              )}
              {swap.status === 'PENDING' && isRequester && (
                <Button variant="outline" size="sm" disabled={acting} onClick={() => handleTransition(swapsApi.withdraw)}>
                  Withdraw Request
                </Button>
              )}
              {swap.status === 'ACCEPTED' && (
                <Button variant="primary" size="sm" disabled={acting} onClick={() => handleTransition(swapsApi.confirmCompletion)}>
                  Confirm Completion
                </Button>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {swap.status === 'COMPLETED' && (
        <FeedbackForm swapId={swap.id} revieweeId={otherUserId} onSubmitted={loadSwap} />
      )}
    </div>
  );
}
