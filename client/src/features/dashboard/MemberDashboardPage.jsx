import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, BookOpen, Repeat, UserRound } from 'lucide-react';
import { Badge, Card, CardBody, CardHeader, Spinner } from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { discoveryApi } from '../discovery/discovery.api.js';
import { MemberCard } from '../discovery/MemberCard.jsx';
import { notificationsApi } from '../notifications/notifications.api.js';
import { profilesApi } from '../profiles/profiles.api.js';
import { swapsApi } from '../swaps/swaps.api.js';

export function MemberDashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [swaps, setSwaps] = useState(null);
  const [notifications, setNotifications] = useState(null);
  const [suggested, setSuggested] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      const [profRes, discRes, swapsRes, notifRes] = await Promise.allSettled([
        profilesApi.getMe(),
        discoveryApi.searchMembers({ limit: 4 }),
        swapsApi.list({ limit: 50 }),
        notificationsApi.list({ limit: 5 }),
      ]);

      if (!active) return;

      if (profRes.status === 'fulfilled') {
        setProfile(profRes.value?.data?.profile || null);
      }
      if (discRes.status === 'fulfilled') {
        const list = discRes.value?.data?.members || [];
        setSuggested(list.filter((m) => m.userId !== user?.id).slice(0, 3));
      }
      if (swapsRes.status === 'fulfilled') {
        setSwaps(swapsRes.value?.data?.swaps || []);
      }
      if (notifRes.status === 'fulfilled') {
        setNotifications(notifRes.value?.data?.notifications || []);
      }
      setLoading(false);
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [user?.id]);

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-8)', display: 'flex', justifyContent: 'center' }}>
        <Spinner label="Loading dashboard..." />
      </div>
    );
  }

  const offeredCount = profile?.offeredSkills?.length ?? 0;
  const wantedCount = profile?.wantedSkills?.length ?? 0;

  const completionChecks = [
    Boolean(profile?.location),
    Boolean(profile?.availability),
    Boolean(profile?.bio),
    offeredCount > 0,
    wantedCount > 0,
  ];
  const completionPct = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  const incomingPending = swaps
    ? swaps.filter((s) => s.status === 'PENDING' && s.recipientId === user?.id).length
    : null;
  const activeSwaps = swaps ? swaps.filter((s) => s.status === 'ACCEPTED').length : null;
  const completedSwaps = swaps ? swaps.filter((s) => s.status === 'COMPLETED').length : null;

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className="sb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="sb-page-title">Welcome back, {user?.name}</h1>
          <p className="sb-page-subtitle">
            Manage your skills, track swap requests, and connect with members.
          </p>
        </div>
        <Link to="/discover" className="sb-btn sb-btn--primary" style={{ textDecoration: 'none' }}>
          Discover Members
        </Link>
      </div>

      <div className="sb-grid-4">
        <Card>
          <CardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>Profile Completion</span>
              <UserRound size={16} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: 'var(--space-2)' }}>
              {completionPct}%
            </div>
            <Link to="/profile" style={{ fontSize: 'var(--text-helper)' }}>
              Update profile
            </Link>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>Skills Listed</span>
              <BookOpen size={16} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: 'var(--space-2)' }}>
              {offeredCount} / {wantedCount}
            </div>
            <div style={{ fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)' }}>
              Offered / Wanted · <Link to="/skills">Manage</Link>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>Swaps</span>
              <Repeat size={16} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: 'var(--space-2)' }}>
              {swaps === null ? '—' : `${incomingPending} / ${activeSwaps}`}
            </div>
            <div style={{ fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)' }}>
              {swaps === null ? 'Awaiting Swaps API' : `Pending / Active (${completedSwaps} done)`}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>Notifications</span>
              <Bell size={16} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: 'var(--space-2)' }}>
              {notifications === null ? '—' : notifications.filter((n) => !n.readAt).length}
            </div>
            <div style={{ fontSize: 'var(--text-helper)', color: 'var(--color-text-secondary)' }}>
              {notifications === null ? 'Awaiting Notifications API' : <Link to="/notifications">View all</Link>}
            </div>
          </CardBody>
        </Card>
      </div>

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
          <h2 style={{ fontSize: 'var(--text-section-title)', fontWeight: 600 }}>Suggested Public Members</h2>
          <Link to="/discover" style={{ fontSize: 'var(--text-label)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {suggested.length === 0 ? (
          <Card>
            <CardBody>
              <p style={{ color: 'var(--color-text-secondary)' }}>No other public members available yet.</p>
            </CardBody>
          </Card>
        ) : (
          <div className="sb-grid-3">
            {suggested.map((m) => (
              <MemberCard key={m.userId} member={m} canRequestSwap={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
