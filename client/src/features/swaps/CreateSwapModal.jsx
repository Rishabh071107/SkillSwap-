import { useEffect, useState } from 'react';
import { Button, Dialog, Input, Select, Spinner, Textarea, useToast } from '../../components/ui/index.js';
import { skillsApi } from '../skills/skills.api.js';
import { swapsApi } from './swaps.api.js';

export function CreateSwapModal({ open, recipient, onClose, onCreated }) {
  const { showToast } = useToast();
  const [myOffered, setMyOffered] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(true);

  const [offeredSkillId, setOfferedSkillId] = useState('');
  const [wantedSkillId, setWantedSkillId] = useState('');
  const [message, setMessage] = useState('');
  const [proposedAvailability, setProposedAvailability] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const recipientOffered = recipient?.offeredSkills || [];

  useEffect(() => {
    if (!open) return;
    setLoadingSkills(true);
    skillsApi
      .listMySkills('OFFERED')
      .then((res) => {
        const approved = (res?.data?.skills || []).filter(
          (s) => s.moderationStatus === 'APPROVED'
        );
        setMyOffered(approved);
        setOfferedSkillId(approved[0]?.skillId || '');
      })
      .catch(() => setMyOffered([]))
      .finally(() => setLoadingSkills(false));

    setWantedSkillId(recipientOffered[0]?.skillId || '');
  }, [open, recipient]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!offeredSkillId || !wantedSkillId) {
      showToast({ title: 'Please select both offered and wanted skills', variant: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      await swapsApi.create({
        recipientId: recipient.userId,
        offeredSkillId,
        wantedSkillId,
        message: message.trim() || undefined,
        proposedAvailability: proposedAvailability.trim() || undefined,
      });
      showToast({ title: 'Swap request sent', variant: 'success' });
      onCreated?.();
      onClose?.();
    } catch (err) {
      showToast({ title: err?.message || 'Unable to create swap request', variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      title={`Request Skill Swap with ${recipient?.name || 'Member'}`}
      onClose={onClose}
    >
      {loadingSkills ? (
        <Spinner label="Loading your approved offered skills..." />
      ) : myOffered.length === 0 ? (
        <p style={{ color: 'var(--color-text-secondary)' }}>
          You need at least one approved <strong>Offered</strong> skill before sending a swap request.
        </p>
      ) : recipientOffered.length === 0 ? (
        <p style={{ color: 'var(--color-text-secondary)' }}>
          This member currently has no approved offered skills to request.
        </p>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <Select
            label="Skill you will teach"
            required
            value={offeredSkillId}
            onChange={(e) => setOfferedSkillId(e.target.value)}
          >
            {myOffered.map((s) => (
              <option key={s.id} value={s.skillId}>
                {s.name}
              </option>
            ))}
          </Select>

          <Select
            label={`Skill you want to learn from ${recipient?.name}`}
            required
            value={wantedSkillId}
            onChange={(e) => setWantedSkillId(e.target.value)}
          >
            {recipientOffered.map((s) => (
              <option key={s.id} value={s.skillId}>
                {s.name}
              </option>
            ))}
          </Select>

          <Input
            label="Proposed availability"
            placeholder="e.g. Saturday afternoons"
            value={proposedAvailability}
            onChange={(e) => setProposedAvailability(e.target.value)}
          />

          <Textarea
            label="Message (optional)"
            placeholder="Introduce yourself and suggest how you would like to structure the swap..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Request'}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
