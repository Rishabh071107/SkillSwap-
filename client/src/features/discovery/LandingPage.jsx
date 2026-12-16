import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Repeat, Search, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, CardBody, Spinner } from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { discoveryApi } from './discovery.api.js';
import { MemberCard } from './MemberCard.jsx';

const FEATURED_SKILLS = ['Excel', 'Photoshop', 'React', 'PostgreSQL', 'Figma', 'Python', 'Public Speaking'];

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [skillQuery, setSkillQuery] = useState('');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    discoveryApi
      .searchMembers({ limit: 3 }, controller.signal)
      .then((res) => setMembers(res?.data?.members || []))
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = skillQuery.trim();
    navigate(q ? `/discover?skill=${encodeURIComponent(q)}` : '/discover');
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-8)' }}>
      <section className="sb-card sb-card__body" style={{ padding: 'var(--space-8)' }}>
        <Badge variant="primary">Peer-to-Peer Skill Exchange</Badge>
        <h1 style={{ fontSize: '2rem', fontWeight: 600, marginTop: 'var(--space-3)', maxWidth: 680, lineHeight: 1.2 }}>
          Learn practical skills by teaching what you already know.
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-3)', maxWidth: 620 }}>
          SkillBridge connects professionals and learners for structured, reciprocal skill swaps — with verified profiles, moderated skill catalogs, and completion-gated feedback.
        </p>

        <form
          onSubmit={handleSearch}
          style={{
            display: 'flex',
            gap: 'var(--space-2)',
            marginTop: 'var(--space-6)',
            maxWidth: 560,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search
              size={16}
              aria-hidden="true"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
            />
            <input
              type="search"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder="Search an offered skill (e.g. Photoshop, Excel)..."
              aria-label="Search offered skill"
              className="sb-input"
              style={{ width: '100%', paddingLeft: 36 }}
            />
          </div>
          <Button type="submit" variant="primary" size="lg">
            Find Members
          </Button>
          {!isAuthenticated && (
            <Button variant="secondary" size="lg" onClick={() => navigate('/register')}>
              Join Free
            </Button>
          )}
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginTop: 'var(--space-4)', alignItems: 'center' }}>
          <span style={{ fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)' }}>Popular:</span>
          {FEATURED_SKILLS.map((skill) => (
            <Link
              key={skill}
              to={`/discover?skill=${encodeURIComponent(skill)}`}
              className="sb-badge sb-badge--neutral"
              style={{ textDecoration: 'none' }}
            >
              {skill}
            </Link>
          ))}
        </div>
      </section>

      <section className="sb-grid-3">
        <Card>
          <CardBody>
            <BookOpen size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600, marginTop: 'var(--space-2)' }}>
              1. List Offered & Wanted Skills
            </h2>
            <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
              Set your availability, bio, and visibility while building your skill catalog.
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <Repeat size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600, marginTop: 'var(--space-2)' }}>
              2. Request & Track Swaps
            </h2>
            <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
              Propose a direct skill exchange and manage progress through Pending, Accepted, and Completed stages.
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <ShieldCheck size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600, marginTop: 'var(--space-2)' }}>
              3. Confirm & Leave Feedback
            </h2>
            <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
              Both participants confirm completion before ratings and reviews are unlocked.
            </p>
          </CardBody>
        </Card>
      </section>

      <section>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
          <div>
            <h2 style={{ fontSize: 'var(--text-section-title)', fontWeight: 600 }}>Public Members</h2>
            <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>
              Verified public profiles with approved offered skills
            </p>
          </div>
          <Link to="/discover" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-label)', fontWeight: 500 }}>
            Browse all <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <Spinner label="Loading public members..." />
        ) : members.length === 0 ? (
          <Card>
            <CardBody>
              <p style={{ color: 'var(--color-text-secondary)' }}>No public members found yet.</p>
            </CardBody>
          </Card>
        ) : (
          <div className="sb-grid-3">
            {members.map((m) => (
              <MemberCard key={m.userId} member={m} canRequestSwap={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
