const trim = (s: string) => s.replace(/\/+$/, '');

export const API_URL = trim(import.meta.env.VITE_API_URL || 'http://localhost:8788');

/** Origin of the guest-facing site. In production the admin lives at /admin on the same domain. */
export const SITE_URL = trim(
  import.meta.env.VITE_SITE_URL || (import.meta.env.DEV ? 'http://localhost:5173' : window.location.origin),
);

export const SITE_ORIGIN = new URL(SITE_URL).origin;
