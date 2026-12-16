import { BrowserRouter } from 'react-router-dom';
import { ErrorBoundary, ToastProvider } from '../components/ui/index.js';
import { AuthProvider } from '../features/auth/AuthContext.jsx';
import { AppRoutes } from '../routes/AppRoutes.jsx';

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
