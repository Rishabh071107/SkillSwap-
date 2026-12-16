import { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Dialog,
  EmptyState,
  ErrorState,
  Input,
  Select,
  Spinner,
  StatusBadge,
  Textarea,
  useToast,
} from '../../components/ui/index.js';
import { skillsApi } from './skills.api.js';

export function MySkillsPage() {
  const { showToast } = useToast();

  const [catalog, setCatalog] = useState([]);
  const [mySkills, setMySkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add skill form
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [skillType, setSkillType] = useState('OFFERED');
  const [description, setDescription] = useState('');
  const [adding, setAdding] = useState(false);

  // Suggest new catalog skill
  const [newSkillName, setNewSkillName] = useState('');
  const [suggesting, setSuggesting] = useState(false);

  // Edit skill modal
  const [editingSkill, setEditingSkill] = useState(null);
  const [editDesc, setEditDesc] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [catRes, myRes] = await Promise.all([
        skillsApi.listCatalog({ limit: 100 }),
        skillsApi.listMySkills(),
      ]);
      const catList = catRes?.data?.skills || [];
      setCatalog(catList);
      if (catList.length > 0 && !selectedSkillId) {
        setSelectedSkillId(catList[0].id);
      }
      setMySkills(myRes?.data?.skills || []);
    } catch (err) {
      setError(err?.message || 'Failed to load skills.');
    } finally {
      setLoading(false);
    }
  }, [selectedSkillId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!selectedSkillId) {
      showToast({ title: 'Please select a skill', variant: 'error' });
      return;
    }
    setAdding(true);
    try {
      await skillsApi.addMySkill({
        skillId: selectedSkillId,
        type: skillType,
        description: description.trim() || null,
      });
      setDescription('');
      showToast({ title: 'Skill added (pending moderation)', variant: 'success' });
      await loadData();
    } catch (err) {
      showToast({ title: err?.message || 'Could not add skill', variant: 'error' });
    } finally {
      setAdding(false);
    }
  };

  const handleSuggestSkill = async (e) => {
    e.preventDefault();
    if (newSkillName.trim().length < 2) return;
    setSuggesting(true);
    try {
      const res = await skillsApi.createCatalog({ name: newSkillName.trim() });
      const created = res?.data?.skill;
      setNewSkillName('');
      showToast({ title: `Added "${created.name}" to catalog`, variant: 'success' });
      await loadData();
      if (created?.id) setSelectedSkillId(created.id);
    } catch (err) {
      showToast({ title: err?.message || 'Could not add catalog skill', variant: 'error' });
    } finally {
      setSuggesting(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingSkill) return;
    setSavingEdit(true);
    try {
      await skillsApi.updateMySkill(editingSkill.id, {
        description: editDesc.trim() || null,
      });
      setEditingSkill(null);
      showToast({ title: 'Skill updated (re-queued for moderation)', variant: 'success' });
      await loadData();
    } catch (err) {
      showToast({ title: err?.message || 'Update failed', variant: 'error' });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (userSkillId) => {
    try {
      await skillsApi.deleteMySkill(userSkillId);
      showToast({ title: 'Skill removed', variant: 'info' });
      setMySkills((prev) => prev.filter((s) => s.id !== userSkillId));
    } catch (err) {
      showToast({ title: err?.message || 'Delete failed', variant: 'error' });
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-8)', display: 'flex', justifyContent: 'center' }}>
        <Spinner label="Loading your skills..." />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadData} />;
  }

  const offered = mySkills.filter((s) => s.type === 'OFFERED');
  const wanted = mySkills.filter((s) => s.type === 'WANTED');

  const renderSkillList = (items, emptyMsg) => {
    if (items.length === 0) {
      return <EmptyState title={emptyMsg} description="Use the form above to add a skill." />;
    }
    return (
      <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 'var(--space-3)',
              padding: 'var(--space-3)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-control)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                <strong>{item.name}</strong>
                <StatusBadge status={item.type} />
                <StatusBadge status={item.moderationStatus} />
              </div>
              {item.description && (
                <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
                  {item.description}
                </p>
              )}
              {item.moderationReason && (
                <p style={{ fontSize: 'var(--text-helper)', color: 'var(--color-danger-text)', marginTop: 4 }}>
                  Moderation note: {item.moderationReason}
                </p>
              )}
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-1)', flexShrink: 0 }}>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Edit ${item.name}`}
                onClick={() => {
                  setEditingSkill(item);
                  setEditDesc(item.description || '');
                }}
              >
                <Edit2 size={14} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Remove ${item.name}`}
                onClick={() => handleDelete(item.id)}
              >
                <Trash2 size={14} />
              </Button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className="sb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="sb-page-title">My Skills</h1>
          <p className="sb-page-subtitle">
            Manage skills you can teach and skills you want to learn. New or edited entries require moderation approval before appearing in public discovery.
          </p>
        </div>
      </div>

      <div className="sb-grid-2">
        <Card>
          <CardHeader title="Add Skill to Profile" />
          <CardBody>
            <form onSubmit={handleAddSkill} style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <Select
                label="Skill"
                required
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
              >
                {catalog.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>

              <Select
                label="Category"
                required
                value={skillType}
                onChange={(e) => setSkillType(e.target.value)}
              >
                <option value="OFFERED">Skills I Can Teach (Offered)</option>
                <option value="WANTED">Skills I Want to Learn (Wanted)</option>
              </Select>

              <Textarea
                label="Description"
                placeholder="Describe your experience level or what you want to focus on..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <Button type="submit" variant="primary" disabled={adding}>
                <Plus size={15} aria-hidden="true" />
                {adding ? 'Adding...' : 'Add Skill'}
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Suggest a Missing Skill"
            subtitle="Add a normalized skill to the shared catalog if it is not listed"
          />
          <CardBody>
            <form onSubmit={handleSuggestSkill} style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <Input
                label="New skill name"
                placeholder="e.g. TypeScript, Video Editing"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
              />
              <Button type="submit" variant="secondary" disabled={suggesting || newSkillName.trim().length < 2}>
                <Plus size={15} aria-hidden="true" />
                {suggesting ? 'Submitting...' : 'Add to Catalog'}
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>

      <div className="sb-grid-2">
        <Card>
          <CardHeader title="Skills I Can Teach" subtitle={`${offered.length} offered`} />
          <CardBody>{renderSkillList(offered, 'No offered skills yet')}</CardBody>
        </Card>

        <Card>
          <CardHeader title="Skills I Want to Learn" subtitle={`${wanted.length} wanted`} />
          <CardBody>{renderSkillList(wanted, 'No wanted skills yet')}</CardBody>
        </Card>
      </div>

      <Dialog
        open={Boolean(editingSkill)}
        title={`Edit ${editingSkill?.name || 'Skill'}`}
        onClose={() => setEditingSkill(null)}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setEditingSkill(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveEdit} disabled={savingEdit}>
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </Button>
          </>
        }
      >
        <Textarea
          label="Description"
          value={editDesc}
          onChange={(e) => setEditDesc(e.target.value)}
          helperText="Updating the description sets moderation status back to Pending."
        />
      </Dialog>
    </div>
  );
}
