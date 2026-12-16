import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../components/layout/AdminLayout.jsx';
import { AuthLayout } from '../components/layout/AuthLayout.jsx';
import { MemberLayout } from '../components/layout/MemberLayout.jsx';
import { PublicLayout } from '../components/layout/PublicLayout.jsx';
import { AdminAnnouncementsPage } from '../features/admin/AdminAnnouncementsPage.jsx';
import { AdminAuditLogPage } from '../features/admin/AdminAuditLogPage.jsx';
import { AdminDashboardPage } from '../features/admin/AdminDashboardPage.jsx';
import { AdminModerationPage } from '../features/admin/AdminModerationPage.jsx';
import { AdminReportsPage } from '../features/admin/AdminReportsPage.jsx';
import { AdminSwapsPage } from '../features/admin/AdminSwapsPage.jsx';
import { AdminUsersPage } from '../features/admin/AdminUsersPage.jsx';
import { LoginPage } from '../features/auth/LoginPage.jsx';
import { RegisterPage } from '../features/auth/RegisterPage.jsx';
import { MemberDashboardPage } from '../features/dashboard/MemberDashboardPage.jsx';
import { DiscoveryPage } from '../features/discovery/DiscoveryPage.jsx';
import { LandingPage } from '../features/discovery/LandingPage.jsx';
import { FeedbackPage } from '../features/feedback/FeedbackPage.jsx';
import { NotificationsPage } from '../features/notifications/NotificationsPage.jsx';
import { MyProfilePage } from '../features/profiles/MyProfilePage.jsx';
import { PublicProfilePage } from '../features/profiles/PublicProfilePage.jsx';
import { MySkillsPage } from '../features/skills/MySkillsPage.jsx';
import { SwapDetailPage } from '../features/swaps/SwapDetailPage.jsx';
import { SwapsPage } from '../features/swaps/SwapsPage.jsx';
import { AdminRoute, GuestOnlyRoute, MemberRoute } from './ProtectedRoute.jsx';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/discover" element={<DiscoveryPage />} />
        <Route path="/profiles/:userId" element={<PublicProfilePage />} />
      </Route>

      {/* Guest-Only Authentication Routes */}
      <Route element={<GuestOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      {/* Protected Member Routes */}
      <Route element={<MemberRoute />}>
        <Route element={<MemberLayout />}>
          <Route path="/dashboard" element={<MemberDashboardPage />} />
          <Route path="/profile" element={<MyProfilePage />} />
          <Route path="/skills" element={<MySkillsPage />} />
          <Route path="/swaps" element={<SwapsPage />} />
          <Route path="/swaps/:swapId" element={<SwapDetailPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>

      {/* Protected Admin Routes */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/moderation" element={<AdminModerationPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/swaps" element={<AdminSwapsPage />} />
          <Route path="/admin/announcements" element={<AdminAnnouncementsPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/audit-log" element={<AdminAuditLogPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
