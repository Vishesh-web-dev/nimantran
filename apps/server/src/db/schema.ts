import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import type { Lang } from '@nimantran/shared';

export interface GuestLocal {
  name?: string;
  nameSrc?: string;
  message?: string;
  messageSrc?: string;
}

const now = (name: 'created_at' | 'updated_at' = 'created_at') => timestamp(name, { withTimezone: true }).notNull().defaultNow();

export const admins = pgTable('admins', {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  name: text().notNull().default(''),
  /** scrypt$N$r$p$salt$hash */
  passwordHash: text('password_hash').notNull(),
  createdAt: now(),
});

export const sessions = pgTable(
  'sessions',
  {
    /** sha256 of the bearer token; the token itself is never stored. */
    tokenHash: text('token_hash').primaryKey(),
    adminId: uuid('admin_id')
      .notNull()
      .references(() => admins.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: now(),
  },
  (t) => [index('sessions_admin_idx').on(t.adminId)],
);

export const invitations = pgTable('invitations', {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique(),
  title: text().notNull(),
  status: text().$type<'draft' | 'published'>().notNull().default('draft'),
  /** The editor's working copy (InvitationContent JSON). */
  draft: jsonb().notNull(),
  draftVersion: integer('draft_version').notNull().default(0),
  /** What guests see. Null until first publish. */
  published: jsonb(),
  publishedVersion: integer('published_version'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  viewCount: integer('view_count').notNull().default(0),
  createdBy: uuid('created_by').references(() => admins.id, { onDelete: 'set null' }),
  createdAt: now(),
  updatedAt: now('updated_at'),
});

export const guests = pgTable(
  'guests',
  {
    id: uuid().primaryKey().defaultRandom(),
    invitationId: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    /** Short random code that makes the personal link: /slug/code */
    code: text().notNull(),
    name: text().notNull(),
    phone: text().notNull().default(''),
    email: text().notNull().default(''),
    side: text().$type<'bride' | 'groom' | 'both'>().notNull().default('both'),
    group: text('group_name').notNull().default(''),
    maxGuests: integer('max_guests').notNull().default(2),
    /** null = all public events. */
    eventIds: jsonb('event_ids').$type<string[] | null>(),
    personalMessage: text('personal_message').notNull().default(''),
    notes: text().notNull().default(''),
    /** Language the personal link opens in. */
    lang: text().$type<Lang>().notNull().default('en'),
    /**
     * Gujarati name and message. `*Src` is the English an automatic
     * translation was made from (absent when written by hand), so an edited
     * English name gets a fresh translation.
     */
    local: jsonb().$type<GuestLocal>().notNull().default({}),
    sentAt: timestamp('sent_at', { withTimezone: true }),
    firstOpenedAt: timestamp('first_opened_at', { withTimezone: true }),
    lastOpenedAt: timestamp('last_opened_at', { withTimezone: true }),
    openCount: integer('open_count').notNull().default(0),
    createdAt: now(),
    updatedAt: now('updated_at'),
  },
  (t) => [
    uniqueIndex('guests_invitation_code_uq').on(t.invitationId, t.code),
    index('guests_invitation_idx').on(t.invitationId),
  ],
);

export const rsvps = pgTable(
  'rsvps',
  {
    id: uuid().primaryKey().defaultRandom(),
    invitationId: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    guestId: uuid('guest_id').references(() => guests.id, { onDelete: 'set null' }),
    name: text().notNull(),
    phone: text().notNull().default(''),
    attending: text().$type<'yes' | 'no' | 'maybe'>().notNull(),
    guestCount: integer('guest_count').notNull().default(0),
    events: jsonb().$type<Array<{ eventId: string; attending: boolean; count: number }>>().notNull().default(sql`'[]'::jsonb`),
    meal: text().notNull().default(''),
    message: text().notNull().default(''),
    createdAt: now(),
    updatedAt: now('updated_at'),
  },
  (t) => [
    index('rsvps_invitation_idx').on(t.invitationId),
    // One response per personal invite; general-link responses are keyed by phone.
    uniqueIndex('rsvps_guest_uq').on(t.guestId).where(sql`guest_id IS NOT NULL`),
    uniqueIndex('rsvps_phone_uq').on(t.invitationId, t.phone).where(sql`guest_id IS NULL AND phone <> ''`),
  ],
);

export const wishes = pgTable(
  'wishes',
  {
    id: uuid().primaryKey().defaultRandom(),
    invitationId: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    guestId: uuid('guest_id').references(() => guests.id, { onDelete: 'set null' }),
    name: text().notNull(),
    message: text().notNull(),
    approved: boolean().notNull().default(true),
    createdAt: now(),
  },
  (t) => [index('wishes_invitation_idx').on(t.invitationId, t.createdAt)],
);

export const media = pgTable(
  'media',
  {
    id: uuid().primaryKey().defaultRandom(),
    invitationId: uuid('invitation_id').references(() => invitations.id, { onDelete: 'set null' }),
    kind: text().$type<'image' | 'video' | 'audio'>().notNull(),
    objectKey: text('object_key').notNull().unique(),
    url: text().notNull(),
    filename: text().notNull(),
    contentType: text('content_type').notNull(),
    size: bigint({ mode: 'number' }).notNull(),
    width: integer(),
    height: integer(),
    duration: integer(),
    status: text().$type<'pending' | 'ready'>().notNull().default('pending'),
    createdBy: uuid('created_by').references(() => admins.id, { onDelete: 'set null' }),
    createdAt: now(),
  },
  (t) => [index('media_invitation_idx').on(t.invitationId, t.createdAt)],
);

/** One row per page open, for the views chart and unique-visitor counts. */
export const visits = pgTable(
  'visits',
  {
    id: uuid().primaryKey().defaultRandom(),
    invitationId: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    guestId: uuid('guest_id').references(() => guests.id, { onDelete: 'set null' }),
    /** Random id kept in the visitor's localStorage. */
    visitorId: text('visitor_id').notNull().default(''),
    createdAt: now(),
  },
  (t) => [index('visits_invitation_idx').on(t.invitationId, t.createdAt)],
);

/** Fixed-window rate limit counters (shared by every function isolate). */
export const rateLimits = pgTable('rate_limits', {
  key: text().primaryKey(),
  windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
  count: integer().notNull(),
});

export type Admin = typeof admins.$inferSelect;
export type InvitationRow = typeof invitations.$inferSelect;
export type GuestRow = typeof guests.$inferSelect;
export type RsvpRow = typeof rsvps.$inferSelect;
export type WishRow = typeof wishes.$inferSelect;
export type MediaRow = typeof media.$inferSelect;
