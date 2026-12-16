import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, MapPin, Repeat, Star } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ErrorState,
  Spinner,
  StatusBadge,
} from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { feedbackApi } from '../feedback/feedback.api.js';
import { CreateSwapModal } from '../swaps/CreateSwapModal.jsx';
import { profilesApi } from './profiles.api.js';

export function PublicProfilePage() {
  const { userId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [swapOpen, setSwapOpen] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await profilesApi.getByUserId(userId);
      setProfile(res?.data?.profile || null);

      try {
        const fbRes = await feedbackApi.getProfileFeedback(userId);
        setReviews(fbRes?.data?.feedback || []);
      } catch {
        setReviews([]);
      }
    } catch (err) {
      setError(err?.message || 'Profile is unavailable or private.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-8)', display: 'flex', justifyContent: 'center' }}>
        <Spinner label="Loading member profile..." />
      </div>
    );
  }

  if (error || !profile) {
    return <ErrorState title="Profile unavailable" message={error} onRetry={loadProfile} />;
  }

  const canRequestSwap = isAuthenticated && user?.id !== profile.userId;

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <Card>
        <CardBody>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <Avatar name={profile.name} src={profile.photoUrl} size={64} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <h1 style={{ fontSize: 'var(--text-page-title)', fontWeight: 600 }}>{profile.name}</h1>
                  <StatusBadge status={profile.visibility} />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', color: 'var(--color-text-secondary)', fontSize: 'var(--text-label)', marginTop: 4 }}>
                  {profile.location && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={14} aria-hidden="true" />
                      {profile.location}
                    </span>
                  )}
                  {profile.availability && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={14} aria-hidden="true" />
                      {profile.availability}
                    </span>
                  )}
                  {profile.feedbackSummary?.totalReviews > 0 && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Star size={14} aria-hidden="true" />
                      <span className="tabular-nums">
                        {profile.feedbackSummary.averageRating} / 5 ({profile.feedbackSummary.totalReviews} reviews)
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {canRequestSwap && (
              <Button variant="primary" onClick={() => setSwapOpen(true)}>
                <Repeat size={16} aria-hidden="true" />
                Request Skill Swap
              </Button>
            )}
          </div>

          {profile.bio && (
            <div style={{ marginTop: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-default)' }}>
              <h2 style={{ fontSize: 'var(--text-label)', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 4 }}>
                About
              </h2>
              <p>{profile.bio}</p>
            </div>
          )}
        </CardBody>
      </Card>

      <div className="sb-grid-2">
        <Card>
          <CardHeader title="Skills Offered" subtitle="Approved skills this member can teach" />
          <CardBody>
            {profile.offeredSkills?.length === 0 ? (
              <p style={{ color: 'var(--color-text-secondary)' }}>No offered skills listed.</p>
            ) : (
              <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
                {profile.offeredSkills.map((s) => (
                  <div key={s.id} style={{ paddingBottom: 'var(--space-2)', borderBottom: '1px solid var(--border-default)' }}>
                    <Badge variant="success">{s.name}</Badge>
                    {s.description && (
                      <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
                        {s.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Skills Wanted" subtitle="Skills this member wants to learn" />
          <CardBody>
            {profile.wantedSkills?.length === 0 ? (
              <p style={{ color: 'var(--color-text-secondary)' }}>No wanted skills listed.</p>
            ) : (
              <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
                {profile.wantedSkills.map((s) => (
                  <div key={s.id} style={{ paddingBottom: 'var(--space-2)', borderBottom: '1px solid var(--border-default)' }}>
                    <Badge variant="info">{s.name}</Badge>
                    {s.description && (
                      <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
                        {s.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Feedback Summary" />
        <CardBody>
          {reviews.length === 0 ? (
            <p style={{ color: 'var(--color-text-secondary)' }}>
              {profile.feedbackSummary?.totalReviews > 0
                ? `Average rating ${profile.feedbackSummary.averageRating}/5 across ${profile.feedbackSummary.totalReviews} reviews.`
                : 'No public feedback reviews yet.'}
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {reviews.map((r) => (
                <div key={r.id} style={{ paddingBottom: 'var(--space-3)', borderBottom: '1px solid var(--border-default)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <Badge variant="neutral">
                      <Star size={12} aria-hidden="true" /> {r.rating}/5
                    </Badge>
                    <span style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>{r.reviewer?.name || 'Member'}</span>
                  </div>
                  {r.comment && <p style={{ marginTop: 4, fontSize: 'var(--text-label)' }}>{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {swapOpen && (
        <CreateSwapModal
          open={swapOpen}
          recipient={profile}
          onClose={() => setSwapOpen(false)}
        />
      )}
    </div>
  );
}
