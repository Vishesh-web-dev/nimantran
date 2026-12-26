import type {
  AdminUser,
  Guest,
  GuestInput,
  InvitationContent,
  InvitationDetail,
  InvitationStats,
  InvitationSummary,
  LoginResponse,
  MediaItem,
  PresignedUpload,
  Rsvp,
  ThemeId,
  Wish,
} from '@nimantran/shared';
import { API_URL } from './config';

const TOKEN_KEY = 'nimantran.admin.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

async function request<T>(method: string, path: string, body?: unknown, auth = true): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Can’t reach the server. Check your internet connection and try again.');
  }

  if (!res.ok) {
    let code = 'ERROR';
    let message = `Something went wrong (${res.status}). Please try again.`;
    try {
      const data = (await res.json()) as { error?: { code?: string; message?: string } };
      if (data.error?.message) message = data.error.message;
      if (data.error?.code) code = data.error.code;
    } catch {
      /* non-JSON error body */
    }
    if (res.status === 401 && auth && path !== '/auth/login') {
      tokenStore.clear();
      onUnauthorized?.();
    }
    throw new ApiError(res.status, code, message);
  }
  return (await res.json()) as T;
}

export const errorMessage = (err: unknown): string =>
  err instanceof Error ? err.message : 'Something went wrong. Please try again.';

export interface CreateInvitationInput {
  title: string;
  slug: string;
  theme?: ThemeId;
  withSampleContent: boolean;
}

export const api = {
  /** English → Gujarati, same order. */
  translate: (texts: string[]) => request<{ texts: string[] }>('POST', '/admin/translate', { lang: 'gu', texts }),
  login: (email: string, password: string) =>
    request<LoginResponse>('POST', '/auth/login', { email, password }, false),
  logout: () => request<{ ok: true }>('POST', '/auth/logout'),
  me: () => request<AdminUser>('GET', '/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: true }>('POST', '/auth/password', { currentPassword, newPassword }),

  listInvitations: () => request<InvitationSummary[]>('GET', '/admin/invitations'),
  createInvitation: (input: CreateInvitationInput) => request<InvitationDetail>('POST', '/admin/invitations', input),
  getInvitation: (id: string) => request<InvitationDetail>('GET', `/admin/invitations/${id}`),
  updateInvitation: (id: string, patch: { title?: string; slug?: string }) =>
    request<InvitationDetail>('PATCH', `/admin/invitations/${id}`, patch),
  deleteInvitation: (id: string) => request<{ ok: true }>('DELETE', `/admin/invitations/${id}`),
  saveDraft: (id: string, content: InvitationContent, baseVersion: number) =>
    request<InvitationDetail>('PUT', `/admin/invitations/${id}/draft`, { content, baseVersion }),
  publish: (id: string) => request<InvitationDetail>('POST', `/admin/invitations/${id}/publish`),
  unpublish: (id: string) => request<InvitationDetail>('POST', `/admin/invitations/${id}/unpublish`),
  duplicate: (id: string) => request<InvitationDetail>('POST', `/admin/invitations/${id}/duplicate`),
  stats: (id: string) => request<InvitationStats>('GET', `/admin/invitations/${id}/stats`),

  listGuests: (id: string) => request<Guest[]>('GET', `/admin/invitations/${id}/guests`),
  createGuest: (id: string, input: GuestInput) => request<Guest>('POST', `/admin/invitations/${id}/guests`, input),
  importGuests: (id: string, guests: GuestInput[]) =>
    request<Guest[]>('POST', `/admin/invitations/${id}/guests/import`, { guests }),
  updateGuest: (gid: string, input: Partial<GuestInput>) => request<Guest>('PUT', `/admin/guests/${gid}`, input),
  deleteGuest: (gid: string) => request<{ ok: true }>('DELETE', `/admin/guests/${gid}`),
  markSent: (gid: string, sent: boolean) => request<Guest>('POST', `/admin/guests/${gid}/sent`, { sent }),
  regenerateCode: (gid: string) => request<Guest>('POST', `/admin/guests/${gid}/regenerate`),

  listRsvps: (id: string) => request<Rsvp[]>('GET', `/admin/invitations/${id}/rsvps`),
  deleteRsvp: (id: string, rid: string) => request<{ ok: true }>('DELETE', `/admin/invitations/${id}/rsvps/${rid}`),
  listWishes: (id: string) => request<Wish[]>('GET', `/admin/invitations/${id}/wishes`),
  setWishApproved: (id: string, wid: string, approved: boolean) =>
    request<{ ok: true }>('PATCH', `/admin/invitations/${id}/wishes/${wid}`, { approved }),
  deleteWish: (id: string, wid: string) => request<{ ok: true }>('DELETE', `/admin/invitations/${id}/wishes/${wid}`),

  listMedia: (invitationId: string) =>
    request<MediaItem[]>('GET', `/admin/media?invitationId=${encodeURIComponent(invitationId)}`),
  presignMedia: (input: { invitationId: string | null; filename: string; contentType: string; size: number }) =>
    request<PresignedUpload>('POST', '/admin/media/presign', input),
  completeMedia: (id: string, meta: { width?: number; height?: number; duration?: number }) =>
    request<MediaItem>('POST', `/admin/media/${id}/complete`, meta),
  deleteMedia: (id: string) => request<{ ok: true }>('DELETE', `/admin/media/${id}`),
};
