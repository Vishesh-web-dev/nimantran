import { Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { setUnauthorizedHandler, tokenStore } from '../lib/api';

export function AuthGate() {
  const nav = useNavigate();
  const loc = useLocation();
  const qc = useQueryClient();
  useEffect(() => {
    setUnauthorizedHandler(() => {
      qc.clear();
      nav('/login', { replace: true, state: { expired: true } });
    });
    return () => setUnauthorizedHandler(null);
  }, [nav, qc]);
  if (!tokenStore.get()) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return <Outlet />;
}
