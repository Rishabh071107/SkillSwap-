import { Navigate, Route, Routes } from 'react-router-dom';
import { FoundationPage } from '../app/FoundationPage.jsx';
import { PublicLayout } from '../components/layout/PublicLayout.jsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<FoundationPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
