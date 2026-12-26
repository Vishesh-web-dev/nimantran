import { z } from 'zod';
import { invitationContentSchema, LANGS, type InvitationContent, type Lang } from './content.js';

/* ─────────────────────────── Shared helpers ─────────────────────────── */

export interface ApiErrorBody {
  error: { code: string; message: string };
}

export function firstIssueMessage(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'Invalid input.';
  const path = issue.path.join('.');
  return path ? `${path}: ${issue.message}` : issue.message;
}

/** Slugs end up in the guest URL: lowercase letters, digits and hyphens. */
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])?$/;
export const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'demo',
  'preview',
  'assets',
  'static',
  'favicon.ico',
  'robots.txt',
  'og',
  'templates',
  'login',
]);

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(SLUG_RE, 'Use 3–60 lowercase letters, numbers and hyphens.')
  .refine((s) => !RESERVED_SLUGS.has(s), 'That address is reserved. Pick another.');

/* ─────────────────────────── Auth ─────────────────────────── */

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email.'),
  password: z.string().min(1, 'Enter your password.').max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8, 'Use at least 8 characters.').max(200),
});

export interface AdminUser {
  id: string;
  email: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  admin: AdminUser;
}

/* ─────────────────────────── Invitations ─────────────────────────── */

export const createInvitationSchema = z.object({
  title: z.string().trim().min(1, 'Give the invitation a name.').max(120),
  slug: slugSchema,
  theme: invitationContentSchema.shape.theme.optional(),
  /** Start from the demo content (names, events, photos) so the preview looks complete. */
  withSampleContent: z.boolean().default(true),
});

export const updateInvitationSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  slug: slugSchema.optional(),
});

export const saveDraftSchema = z.object({
  content: z.unknown(),
  /** Optimistic concurrency: the draftVersion the editor loaded. */
  baseVersion: z.number().int().min(0).optional(),
});

export type InvitationStatus = 'draft' | 'published';

export interface InvitationSummary {
  id: string;
  slug: string;
  title: string;
  theme: InvitationContent['theme'];
  status: InvitationStatus;
  /** True when the draft has edits that are not published yet. */
  hasUnpublishedChanges: boolean;
  coverUrl: string | null;
  mainDate: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  stats: {
    views: number;
    guests: number;
    opened: number;
    rsvpYes: number;
    rsvpNo: number;
    headcount: number;
  };
}

export interface InvitationDetail {
  id: string;
  slug: string;
  title: string;
  status: InvitationStatus;
  draft: InvitationContent;
  draftVersion: number;
  published: InvitationContent | null;
  hasUnpublishedChanges: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface InvitationStats {
  views: number;
  uniqueVisitors: number;
  guests: { total: number; sent: number; opened: number; responded: number };
  rsvp: { yes: number; no: number; maybe: number; headcount: number };
  events: Array<{ eventId: string; name: string; attending: number; declined: number; headcount: number }>;
  daily: Array<{ day: string; views: number; rsvps: number }>;
  recent: Array<{ type: 'rsvp' | 'wish' | 'open'; at: string; name: string; detail: string }>;
}

/* ─────────────────────────── Guests (personal invite links) ─────────────────────────── */

export const guestInputSchema = z.object({
  /** How the invite addresses them: "Sharma Family", "Rohan & Priya". */
  name: z.string().trim().min(1, 'Enter a name.').max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+0-9 ()-]*$/, 'Use digits, spaces and + only.')
    .default(''),
  email: z.string().trim().max(160).default(''),
  side: z.enum(['bride', 'groom', 'both']).default('both'),
  group: z.string().trim().max(60).default(''),
  /** Most people this invite covers (used to cap the RSVP headcount). */
  maxGuests: z.number().int().min(1).max(50).default(2),
  /** null = every public event. Otherwise exactly these event ids (may include private events). */
  eventIds: z.array(z.string().max(64)).max(20).nullable().default(null),
  personalMessage: z.string().trim().max(500).default(''),
  notes: z.string().trim().max(500).default(''),
  /** Language their personal link opens in. */
  lang: z.enum(LANGS).default('en'),
  /**
   * Their name and personal message in Gujarati, written by hand. Empty
   * means "translate it for me"; left out means "keep what is there".
   */
  nameLocal: z.string().trim().max(160).optional(),
  messageLocal: z.string().trim().max(800).optional(),
});
export type GuestInput = z.input<typeof guestInputSchema>;

export const guestImportSchema = z.object({
  guests: z.array(guestInputSchema).min(1).max(1000),
});

export interface Guest {
  id: string;
  invitationId: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  side: 'bride' | 'groom' | 'both';
  group: string;
  maxGuests: number;
  eventIds: string[] | null;
  personalMessage: string;
  notes: string;
  lang: Lang;
  /** Gujarati name and message (automatic unless written by hand). */
  nameLocal: string;
  messageLocal: string;
  sentAt: string | null;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  openCount: number;
  createdAt: string;
  rsvp: { attending: RsvpAttending; guestCount: number; updatedAt: string } | null;
}

/* ─────────────────────────── Translation ─────────────────────────── */

export const translateRequestSchema = z.object({
  lang: z.enum(['gu']),
  texts: z.array(z.string().max(4000)).min(1).max(400),
});
export interface TranslateResponse {
  /** Same order as the request. */
  texts: string[];
}

/* ─────────────────────────── RSVP ─────────────────────────── */

export type RsvpAttending = 'yes' | 'no' | 'maybe';

export const rsvpSubmitSchema = z.object({
  code: z.string().trim().max(32).optional(),
  name: z.string().trim().min(1, 'Please enter your name.').max(120),
  phone: z.string().trim().max(30).default(''),
  attending: z.enum(['yes', 'no', 'maybe']),
  guestCount: z.number().int().min(0).max(50).default(1),
  events: z
    .array(z.object({ eventId: z.string().max(64), attending: z.boolean(), count: z.number().int().min(0).max(50) }))
    .max(20)
    .default([]),
  meal: z.enum(['', 'veg', 'jain', 'non-veg', 'vegan']).default(''),
  message: z.string().trim().max(1000).default(''),
  /** Honeypot: real people never fill it. */
  website: z.string().max(200).optional(),
});
export type RsvpSubmit = z.input<typeof rsvpSubmitSchema>;

export interface Rsvp {
  id: string;
  invitationId: string;
  guestId: string | null;
  guestName: string | null;
  name: string;
  phone: string;
  attending: RsvpAttending;
  guestCount: number;
  events: Array<{ eventId: string; attending: boolean; count: number }>;
  meal: string;
  message: string;
  createdAt: string;
  updatedAt: string;
}

/* ─────────────────────────── Wishes (guestbook) ─────────────────────────── */

export const wishSubmitSchema = z.object({
  code: z.string().trim().max(32).optional(),
  name: z.string().trim().min(1, 'Please enter your name.').max(80),
  message: z.string().trim().min(2, 'Write a few words.').max(600),
  website: z.string().max(200).optional(),
});

export interface Wish {
  id: string;
  name: string;
  message: string;
  approved: boolean;
  createdAt: string;
}

/* ─────────────────────────── Media library ─────────────────────────── */

export const MEDIA_LIMITS = {
  image: 15 * 1024 * 1024,
  video: 200 * 1024 * 1024,
  audio: 30 * 1024 * 1024,
} as const;

export const ALLOWED_MEDIA_TYPES: Record<string, 'image' | 'video' | 'audio'> = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/webp': 'image',
  'image/avif': 'image',
  'image/gif': 'image',
  'image/svg+xml': 'image',
  'video/mp4': 'video',
  'video/webm': 'video',
  'video/quicktime': 'video',
  'audio/mpeg': 'audio',
  'audio/mp3': 'audio',
  'audio/mp4': 'audio',
  'audio/aac': 'audio',
  'audio/ogg': 'audio',
  'audio/wav': 'audio',
  'audio/x-m4a': 'audio',
};

export const presignMediaSchema = z.object({
  invitationId: z.string().uuid().nullable().default(null),
  filename: z.string().trim().min(1).max(200),
  contentType: z.string().refine((t) => t in ALLOWED_MEDIA_TYPES, 'That file type is not supported.'),
  size: z.number().int().positive(),
});

export const completeMediaSchema = z.object({
  width: z.number().int().positive().max(20000).optional(),
  height: z.number().int().positive().max(20000).optional(),
  duration: z.number().positive().max(36000).optional(),
});

export interface PresignedUpload {
  media: MediaItem;
  /** multipart/form-data POST: append every field, then the file as "file" (last). */
  upload: { url: string; fields: Record<string, string> };
}

export interface MediaItem {
  id: string;
  invitationId: string | null;
  kind: 'image' | 'video' | 'audio';
  url: string;
  filename: string;
  contentType: string;
  size: number;
  width: number | null;
  height: number | null;
  duration: number | null;
  status: 'pending' | 'ready';
  createdAt: string;
}

/* ─────────────────────────── Public (guest) payload ─────────────────────────── */

export interface PublicGuest {
  code: string;
  /** Already in the guest's language. */
  name: string;
  lang: Lang;
  maxGuests: number;
  personalMessage: string;
}

export interface PublicInvitation {
  slug: string;
  /** Published content with events already filtered for this visitor. */
  content: InvitationContent;
  guest: PublicGuest | null;
  rsvp: Pick<Rsvp, 'attending' | 'guestCount' | 'events' | 'meal' | 'message' | 'name' | 'phone'> | null;
  wishes: Array<Pick<Wish, 'id' | 'name' | 'message' | 'createdAt'>>;
  /** The RSVP deadline has passed. */
  rsvpClosed: boolean;
}

export interface PublicMeta {
  title: string;
  description: string;
  image: string | null;
  theme: InvitationContent['theme'];
}
