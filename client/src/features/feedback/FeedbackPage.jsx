import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { Badge, Card, CardBody, CardHeader, EmptyState, ErrorState, Spinner } from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { feedbackApi } from './feedback.api.js';

export function FeedbackPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFeedback = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const res = await feedbackApi.getProfileFeedback(user.id);
      setReviews(res?.data?.feedback || []);
    } catch (err) {
      setError(err?.message || 'Unable to load feedback.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className="sb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="sb-page-title">Feedback & Ratings</h1>
          <p className="sb-page-subtitle">Reviews received from completed skill swaps.</p>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading feedback..." />
      ) : error ? (
        <ErrorState
          title="Feedback API unavailable"
          message={`${error} (Feedback endpoints are awaiting backend integration.)`}
          onRetry={loadFeedback}
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No feedback received yet"
          description="Complete a skill swap to become eligible for peer feedback."
        />
      ) : (
        <Card>
          <CardHeader title={`Received Reviews (${reviews.length})`} />
          <CardBody>
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {reviews.map((r) => (
                <div key={r.id} style={{ paddingBottom: 'var(--space-3)', borderBottom: '1px solid var(--border-default)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <Badge variant="primary">
                      <Star size={12} aria-hidden="true" /> {r.rating}/5
                    </Badge>
                    <strong>{r.reviewer?.name || 'Member'}</strong>
                  </div>
                  {r.comment && <p style={{ marginTop: 4, color: 'var(--color-text-secondary)' }}>{r.comment}</p>}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
