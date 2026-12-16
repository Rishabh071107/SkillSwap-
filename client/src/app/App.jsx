import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from '../components/ui/index.js';
import { AppRoutes } from '../routes/AppRoutes.jsx';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}
