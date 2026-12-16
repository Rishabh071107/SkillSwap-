import { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, Save, Upload } from 'lucide-react';
import {
  Avatar,
  Button,
  Card,
  CardBody,
  CardHeader,
  ErrorState,
  Input,
  Spinner,
  StatusBadge,
  Textarea,
  useToast,
} from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { profilesApi } from './profiles.api.js';

export function MyProfilePage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [togglingVis, setTogglingVis] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await profilesApi.getMe();
      const p = res?.data?.profile;
      setProfile(p);
      setName(p?.name || '');
      setLocation(p?.location || '');
      setAvailability(p?.availability || '');
      setBio(p?.bio || '');
    } catch (err) {
      setError(err?.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast({ title: 'Name must be at least 2 characters', variant: 'error' });
      return;
    }
    setSaving(true);
    try {
      const res = await profilesApi.updateMe({
        name: name.trim(),
        location: location.trim() || null,
        availability: availability.trim() || null,
        bio: bio.trim() || null,
      });
      setProfile(res?.data?.profile);
      await refreshUser();
      showToast({ title: 'Profile updated', variant: 'success' });
    } catch (err) {
      showToast({ title: err?.message || 'Failed to update profile', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await profilesApi.uploadPhoto(file);
      setProfile(res?.data?.profile);
      await refreshUser();
      showToast({ title: 'Profile photo updated', variant: 'success' });
    } catch (err) {
      showToast({ title: err?.message || 'Photo upload failed', variant: 'error' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleToggleVisibility = async () => {
    if (!profile) return;
    const next = profile.visibility === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC';
    setTogglingVis(true);
    try {
      const res = await profilesApi.updateVisibility(next);
      setProfile(res?.data?.profile);
      showToast({
        title: `Profile is now ${next === 'PUBLIC' ? 'Public' : 'Private'}`,
        variant: 'info',
      });
    } catch (err) {
      showToast({ title: err?.message || 'Failed to update visibility', variant: 'error' });
    } finally {
      setTogglingVis(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-8)', display: 'flex', justifyContent: 'center' }}>
        <Spinner label="Loading your profile..." />
      </div>
    );
  }

  if (error || !profile) {
    return <ErrorState message={error} onRetry={loadProfile} />;
  }

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className="sb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="sb-page-title">My Profile</h1>
          <p className="sb-page-subtitle">Manage your public identity, availability, and visibility.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <StatusBadge status={profile.visibility} />
          <Button variant="secondary" size="sm" onClick={handleToggleVisibility} disabled={togglingVis}>
            {profile.visibility === 'PUBLIC' ? <EyeOff size={15} /> : <Eye size={15} />}
            {profile.visibility === 'PUBLIC' ? 'Make Private' : 'Make Public'}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader title="Profile Photo" subtitle="JPEG, PNG, or WebP up to 2 MB" />
        <CardBody>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
            <Avatar name={profile.name} src={profile.photoUrl} size={64} />
            <div>
              <label className="sb-btn sb-btn--secondary sb-btn--sm" style={{ cursor: uploading ? 'not-allowed' : 'pointer' }}>
                <Upload size={14} aria-hidden="true" />
                {uploading ? 'Uploading...' : 'Upload New Photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Basic Information" />
        <CardBody>
          <form onSubmit={handleSave} style={{ display: 'grid', gap: 'var(--space-4)' }}>
            <div className="sb-grid-2">
              <Input
                label="Full name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Email"
                value={profile.email || ''}
                disabled
                helperText="Email cannot be changed."
              />
            </div>

            <div className="sb-grid-2">
              <Input
                label="Location"
                placeholder="e.g. Coimbatore, Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <Input
                label="Availability"
                placeholder="e.g. Weekends, Weekday evenings"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              />
            </div>

            <Textarea
              label="Bio"
              placeholder="Share your background and what you enjoy teaching or learning..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />

            <div>
              <Button type="submit" variant="primary" disabled={saving}>
                <Save size={15} aria-hidden="true" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
