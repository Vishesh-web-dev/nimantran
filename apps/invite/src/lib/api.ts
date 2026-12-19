import type { PublicInvitation, RsvpSubmit, Wish } from '@nimantran/shared';
import { API_URL } from './config';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'You seem to be offline. Check your connection and try again.');
  }
  const body = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    const err = (body as { error?: { code?: string; message?: string } } | null)?.error;
    throw new ApiError(res.status, err?.code ?? 'ERROR', err?.message ?? 'Something went wrong. Please try again.');
  }
  return body as T;
}

export function fetchInvitation(slug: string, code?: string): Promise<PublicInvitation> {
  const q = code ? `?code=${encodeURIComponent(code)}` : '';
  return request(`/public/invitations/${encodeURIComponent(slug)}${q}`);
}

export function sendRsvp(slug: string, body: RsvpSubmit) {
  return request<{ ok: true; attending: string; guestCount: number }>(`/public/invitations/${encodeURIComponent(slug)}/rsvp`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function sendWish(slug: string, body: { code?: string; name: string; message: string; website?: string }) {
  return request<{ ok: true; wish: Pick<Wish, 'id' | 'name' | 'message' | 'createdAt'> }>(
    `/public/invitations/${encodeURIComponent(slug)}/wishes`,
    { method: 'POST', body: JSON.stringify(body) },
  );
}

export function recordVisit(slug: string, code?: string) {
  const key = `nim:v:${slug}:${code ?? ''}`;
  // Count a visit at most once per tab session.
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, '1');
  void request(`/public/invitations/${encodeURIComponent(slug)}/visit`, {
    method: 'POST',
    body: JSON.stringify({ code, visitorId: visitorId() }),
    keepalive: true,
  }).catch(() => undefined);
}

function visitorId(): string {
  try {
    let id = localStorage.getItem('nim:visitor');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('nim:visitor', id);
    }
    return id;
  } catch {
    return '';
  }
}
