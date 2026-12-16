import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { Button, Card, CardBody, CardHeader, Input, useToast } from '../../components/ui/index.js';
import { useAuth } from './AuthContext.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      showToast({ title: `Welcome back, ${user.name}`, variant: 'success' });
      const fallback = user.role === 'ADMIN' ? '/admin' : '/dashboard';
      navigate(location.state?.from?.pathname || fallback, { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Sign in to SkillBridge"
        subtitle="Enter your account credentials to continue"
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
            label="Email address"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" variant="primary" disabled={submitting} style={{ width: '100%' }}>
            <LogIn size={16} aria-hidden="true" />
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>

          <p style={{ textAlign: 'center', fontSize: 'var(--text-label)', color: 'var(--color-text-secondary)' }}>
            New to SkillBridge? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </CardBody>
    </Card>
  );
}
