import { Link } from 'react-router-dom';
import { Clock, MapPin, Repeat, Star } from 'lucide-react';
import { Avatar, Badge, Button, Card, CardBody } from '../../components/ui/index.js';

export function MemberCard({ member, onRequestSwap, canRequestSwap }) {
  const offered = member.offeredSkills || [];
  const wanted = member.wantedSkills || [];
  const matchingIds = new Set((member.matchingOfferedSkills || []).map((s) => s.id));

  return (
    <Card>
      <CardBody>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Avatar name={member.name} src={member.photoUrl} size={44} />
            <div>
              <h3 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>{member.name}</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
                {member.location && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} aria-hidden="true" />
                    {member.location}
                  </span>
                )}
                {member.availability && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} aria-hidden="true" />
                    {member.availability}
                  </span>
                )}
              </div>
            </div>
          </div>

          {member.feedbackSummary?.totalReviews > 0 && (
            <Badge variant="neutral">
              <Star size={12} aria-hidden="true" />
              <span className="tabular-nums">
                {member.feedbackSummary.averageRating} ({member.feedbackSummary.totalReviews})
              </span>
            </Badge>
          )}
        </div>

        {member.bio && (
          <p style={{ marginTop: 'var(--space-3)', fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>
            {member.bio.length > 130 ? `${member.bio.slice(0, 130)}...` : member.bio}
          </p>
        )}

        <div style={{ marginTop: 'var(--space-4)', display: 'grid', gap: 'var(--space-2)' }}>
          <div>
            <div style={{ fontSize: 'var(--text-helper)', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 4 }}>
              Skills Offered
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)' }}>
              {offered.length === 0 ? (
                <span style={{ fontSize: 'var(--text-helper)', color: 'var(--color-text-muted)' }}>None listed</span>
              ) : (
                offered.map((s) => (
                  <Badge key={s.id} variant={matchingIds.has(s.id) ? 'primary' : 'success'}>
                    {s.name}
                  </Badge>
                ))
              )}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 'var(--text-helper)', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 4 }}>
              Skills Wanted
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)' }}>
              {wanted.length === 0 ? (
                <span style={{ fontSize: 'var(--text-helper)', color: 'var(--color-text-muted)' }}>None listed</span>
              ) : (
                wanted.map((s) => (
                  <Badge key={s.id} variant="info">
                    {s.name}
                  </Badge>
                ))
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-4)', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--border-default)' }}>
          <Link to={`/profiles/${member.userId}`} className="sb-btn sb-btn--secondary sb-btn--sm" style={{ flex: 1, textDecoration: 'none' }}>
            View Profile
          </Link>
          {canRequestSwap && (
            <Button variant="primary" size="sm" style={{ flex: 1 }} onClick={() => onRequestSwap?.(member)}>
              <Repeat size={14} aria-hidden="true" />
              Request Swap
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
