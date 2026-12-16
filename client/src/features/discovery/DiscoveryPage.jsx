import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import {
  Button,
  Card,
  CardBody,
  EmptyState,
  ErrorState,
  Input,
  Select,
  Spinner,
} from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { CreateSwapModal } from '../swaps/CreateSwapModal.jsx';
import { discoveryApi } from './discovery.api.js';
import { MemberCard } from './MemberCard.jsx';

export function DiscoveryPage() {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [skill, setSkill] = useState(searchParams.get('skill') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [availability, setAvailability] = useState(searchParams.get('availability') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'recent');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [members, setMembers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [swapRecipient, setSwapRecipient] = useState(null);

  const fetchMembers = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await discoveryApi.searchMembers(
        {
          skill: searchParams.get('skill') || undefined,
          location: searchParams.get('location') || undefined,
          availability: searchParams.get('availability') || undefined,
          sort: searchParams.get('sort') || 'recent',
          page: Number(searchParams.get('page')) || 1,
          limit: 12,
        },
        signal
      );
      setMembers(res?.data?.members || []);
      setMeta(res?.meta || { page: 1, limit: 12, total: 0, totalPages: 1 });
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err?.message || 'Failed to load members.');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    fetchMembers(controller.signal);
    return () => controller.abort();
  }, [fetchMembers]);

  const applyFilters = (e) => {
    e?.preventDefault();
    const next = new URLSearchParams();
    if (skill.trim()) next.set('skill', skill.trim());
    if (location.trim()) next.set('location', location.trim());
    if (availability.trim()) next.set('availability', availability.trim());
    if (sort !== 'recent') next.set('sort', sort);
    next.set('page', '1');
    setPage(1);
    setSearchParams(next);
  };

  const changePage = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setPage(nextPage);
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSkill('');
    setLocation('');
    setAvailability('');
    setSort('recent');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className="sb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="sb-page-title">Discover Members</h1>
          <p className="sb-page-subtitle">
            Search public members by approved offered skills, location, and availability.
          </p>
        </div>
      </div>

      <Card>
        <CardBody>
          <form
            onSubmit={applyFilters}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 'var(--space-3)',
              alignItems: 'end',
            }}
          >
            <Input
              label="Offered skill"
              placeholder="e.g. Photoshop, Excel"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
            />
            <Input
              label="Location"
              placeholder="e.g. Coimbatore"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <Input
              label="Availability"
              placeholder="e.g. Weekends"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            />
            <Select label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recent">Most Recent</option>
              <option value="name">Name (A–Z)</option>
            </Select>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <Button type="submit" variant="primary" style={{ flex: 1 }}>
                <Search size={15} aria-hidden="true" />
                Search
              </Button>
              <Button type="button" variant="secondary" onClick={resetFilters}>
                Reset
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {loading ? (
        <div style={{ padding: 'var(--space-8)', display: 'flex', justifyContent: 'center' }}>
          <Spinner label="Searching public members..." />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchMembers()} />
      ) : members.length === 0 ? (
        <EmptyState
          title="No matching members found"
          description="Try broadening your skill, location, or availability filters."
          action={
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <div style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>
            Showing <strong className="tabular-nums">{members.length}</strong> of{' '}
            <strong className="tabular-nums">{meta.total}</strong> public members
          </div>

          <div className="sb-grid-3">
            {members.map((member) => (
              <MemberCard
                key={member.userId}
                member={member}
                canRequestSwap={isAuthenticated && member.userId !== user?.id}
                onRequestSwap={(m) => setSwapRecipient(m)}
              />
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 'var(--space-3)' }}>
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => changePage(page - 1)}
              >
                Previous
              </Button>
              <span className="tabular-nums" style={{ fontSize: 'var(--text-label)' }}>
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => changePage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      {swapRecipient && (
        <CreateSwapModal
          open={Boolean(swapRecipient)}
          recipient={swapRecipient}
          onClose={() => setSwapRecipient(null)}
        />
      )}
    </div>
  );
}
