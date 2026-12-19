export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8788').replace(/\/+$/, '');

export const ADMIN_ORIGINS = (import.meta.env.VITE_ADMIN_ORIGINS ?? '')
  .split(',')
  .map((o: string) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

export const SITE_URL = typeof window !== 'undefined' ? window.location.origin : '';
