import { Navigate, Route, Routes } from 'react-router';
import { AuthGate } from './components/AuthGate';
import { LoginPage } from './pages/Login';
import { DashboardPage } from './pages/Dashboard';
import { AccountPage } from './pages/Account';
import { EditorLayout } from './editor/EditorLayout';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<AuthGate />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/invitations/:id" element={<Navigate to="overview" replace />} />
        <Route path="/invitations/:id/:tab" element={<EditorLayout />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
