import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { Button, Card, CardBody, CardHeader, Input, useToast } from '../../components/ui/index.js';
import { useAuth } from './AuthContext.jsx';

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!email.trim()) {
      setError('A valid email address is required.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      showToast({ title: `Account created for ${user.name}`, variant: 'success' });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const detailMsg = err?.details?.[0]?.message;
      setError(detailMsg || err?.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Create your SkillBridge account"
        subtitle="Join the community to teach skills and learn from peers"
      />
      <CardBody>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--space-4)' }} noValidate>
          {error && (
            <div
              role="alert"
              style={{
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-control)',
                backgroundColor: 'var(--color-danger-bg)',
                color: 'var(--color-danger-text)',
                fontSize: 'var(--text-label)',
              }}
            >
              {error}
            </div>
          )}

          <Input
            label="Full name"
            type="text"
            required
            autoComplete="name"
            placeholder="Aarav Kumar"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            label="Email address"
            type="email"
            required
            autoComplete="email"
            placeholder="aarav@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            helperText="Use at least 8 characters."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" variant="primary" disabled={submitting} style={{ width: '100%' }}>
            <UserPlus size={16} aria-hidden="true" />
            {submitting ? 'Creating account...' : 'Create Account'}
          </Button>

          <p style={{ textAlign: 'center', fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </CardBody>
    </Card>
  );
}
