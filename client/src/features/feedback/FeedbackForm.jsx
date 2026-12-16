import { useState } from 'react';
import { Star } from 'lucide-react';
import { Button, Card, CardBody, CardHeader, Textarea, useToast } from '../../components/ui/index.js';
import { feedbackApi } from './feedback.api.js';

export function FeedbackForm({ swapId, revieweeId, onSubmitted }) {
  const { showToast } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await feedbackApi.submit(swapId, {
        revieweeId,
        rating,
        comment: comment.trim() || undefined,
      });
      showToast({ title: 'Feedback submitted', variant: 'success' });
      setComment('');
      onSubmitted?.();
    } catch (err) {
      showToast({ title: err?.message || 'Unable to submit feedback', variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Leave Feedback" subtitle="Rate your completed skill exchange (1–5)" />
      <CardBody>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <div>
            <span className="sb-field__label">Rating</span>
            <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 6 }}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Button
                  key={num}
                  type="button"
                  size="sm"
                  variant={rating >= num ? 'primary' : 'secondary'}
                  aria-label={`Rate ${num} out of 5`}
                  onClick={() => setRating(num)}
                >
                  <Star size={14} aria-hidden="true" />
                  {num}
                </Button>
              ))}
            </div>
          </div>

          <Textarea
            label="Comment (optional)"
            placeholder="Share how the learning session went..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <div>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
