import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { EmptyState, Spinner, Button } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.jsx';

export function MemberRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="sb-main" style={{ display: 'flex', justifyContent: 'center', paddingTop: 64 }}>
        <Spinner label="Restoring session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export function AdminRoute() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="sb-main" style={{ display: 'flex', justifyContent: 'center', paddingTop: 64 }}>
        <Spinner label="Verifying administrator access..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="sb-main" style={{ maxWidth: 520 }}>
        <EmptyState
          icon={ShieldAlert}
          title="403 — Administrator Access Required"
          description="You do not have permission to access the SkillBridge Admin Console."
          action={
            <Button variant="primary" onClick={() => (window.location.href = '/dashboard')}>
              Return to Member Dashboard
            </Button>
          }
        />
      </div>
    );
  }

  return <Outlet />;
}

export function GuestOnlyRoute() {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="sb-main" style={{ display: 'flex', justifyContent: 'center', paddingTop: 64 }}>
        <Spinner label="Loading..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  }

  return <Outlet />;
}
