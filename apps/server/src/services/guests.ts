import { randomInt } from 'node:crypto';
import { and, asc, eq, sql } from 'drizzle-orm';
import { guestInputSchema, type Guest, type Rsvp } from '@nimantran/shared';
import type { z } from 'zod';
import type { Db } from '../db/client.js';
import { guests, invitations, rsvps, type GuestRow, type RsvpRow } from '../db/schema.js';
import { AppError, PG_UNIQUE_VIOLATION, pgCode } from '../http/errors.js';

type GuestInput = z.output<typeof guestInputSchema>;

/** Unambiguous alphabet (no 0/o/1/l/i) so codes survive being read aloud. */
const ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
export function newGuestCode(length = 6): string {
  let out = '';
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

const iso = (d: Date | null) => (d ? d.toISOString() : null);

function toGuest(row: GuestRow, rsvp?: Pick<RsvpRow, 'attending' | 'guestCount' | 'updatedAt'> | null): Guest {
  return {
    id: row.id,
    invitationId: row.invitationId,
    code: row.code,
    name: row.name,
    phone: row.phone,
    email: row.email,
    side: row.side,
    group: row.group,
    maxGuests: row.maxGuests,
    eventIds: row.eventIds ?? null,
    personalMessage: row.personalMessage,
    notes: row.notes,
    sentAt: iso(row.sentAt),
    firstOpenedAt: iso(row.firstOpenedAt),
    lastOpenedAt: iso(row.lastOpenedAt),
    openCount: row.openCount,
    createdAt: row.createdAt.toISOString(),
    rsvp: rsvp ? { attending: rsvp.attending, guestCount: rsvp.guestCount, updatedAt: rsvp.updatedAt.toISOString() } : null,
  };
}

async function assertInvitation(db: Db, invitationId: string): Promise<void> {
  const [row] = await db.select({ id: invitations.id }).from(invitations).where(eq(invitations.id, invitationId)).limit(1);
  if (!row) throw new AppError('NOT_FOUND', 'That invitation no longer exists.');
}

export async function listGuests(db: Db, invitationId: string): Promise<Guest[]> {
  await assertInvitation(db, invitationId);
  const rows = await db
    .select({ guest: guests, rsvp: { attending: rsvps.attending, guestCount: rsvps.guestCount, updatedAt: rsvps.updatedAt } })
    .from(guests)
    .leftJoin(rsvps, eq(rsvps.guestId, guests.id))
    .where(eq(guests.invitationId, invitationId))
    .orderBy(asc(guests.createdAt));
  return rows.map((r) => toGuest(r.guest, r.rsvp?.attending ? r.rsvp : null));
}

async function insertWithCode(db: Db, invitationId: string, input: GuestInput): Promise<GuestRow> {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [row] = await db
        .insert(guests)
        .values({ ...input, invitationId, code: newGuestCode() })
        .returning();
      return row!;
    } catch (err) {
      if (pgCode(err) !== PG_UNIQUE_VIOLATION) throw err;
    }
  }
  throw new Error('Could not generate a unique guest code');
}

export async function createGuest(db: Db, invitationId: string, input: GuestInput): Promise<Guest> {
  await assertInvitation(db, invitationId);
  return toGuest(await insertWithCode(db, invitationId, input));
}

export async function importGuests(db: Db, invitationId: string, list: GuestInput[]): Promise<Guest[]> {
  await assertInvitation(db, invitationId);
  const created: Guest[] = [];
  for (const input of list) created.push(toGuest(await insertWithCode(db, invitationId, input)));
  return created;
}

export async function updateGuest(db: Db, guestId: string, input: Partial<GuestInput>): Promise<Guest> {
  const [row] = await db
    .update(guests)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(guests.id, guestId))
    .returning();
  if (!row) throw new AppError('NOT_FOUND', 'That guest no longer exists.');
  const [rsvp] = await db.select().from(rsvps).where(eq(rsvps.guestId, guestId)).limit(1);
  return toGuest(row, rsvp ?? null);
}

export async function deleteGuest(db: Db, guestId: string): Promise<void> {
  const res = await db.delete(guests).where(eq(guests.id, guestId)).returning({ id: guests.id });
  if (!res.length) throw new AppError('NOT_FOUND', 'That guest no longer exists.');
}

export async function markSent(db: Db, guestId: string, sent: boolean): Promise<Guest> {
  const [row] = await db
    .update(guests)
    .set({ sentAt: sent ? sql`coalesce(${guests.sentAt}, now())` : null, updatedAt: new Date() })
    .where(eq(guests.id, guestId))
    .returning();
  if (!row) throw new AppError('NOT_FOUND', 'That guest no longer exists.');
  const [rsvp] = await db.select().from(rsvps).where(eq(rsvps.guestId, guestId)).limit(1);
  return toGuest(row, rsvp ?? null);
}

/** Changes the personal link (e.g. it was forwarded to the wrong person). */
export async function regenerateCode(db: Db, guestId: string): Promise<Guest> {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [row] = await db
        .update(guests)
        .set({ code: newGuestCode(), updatedAt: new Date() })
        .where(eq(guests.id, guestId))
        .returning();
      if (!row) throw new AppError('NOT_FOUND', 'That guest no longer exists.');
      return toGuest(row);
    } catch (err) {
      if (pgCode(err) !== PG_UNIQUE_VIOLATION) throw err;
    }
  }
  throw new Error('Could not generate a unique guest code');
}

/* ─────────────────────────── RSVPs (admin side) ─────────────────────────── */

export async function listRsvps(db: Db, invitationId: string): Promise<Rsvp[]> {
  await assertInvitation(db, invitationId);
  const rows = await db
    .select({ rsvp: rsvps, guestName: guests.name })
    .from(rsvps)
    .leftJoin(guests, eq(guests.id, rsvps.guestId))
    .where(eq(rsvps.invitationId, invitationId))
    .orderBy(sql`${rsvps.updatedAt} DESC`);
  return rows.map(({ rsvp, guestName }) => ({
    id: rsvp.id,
    invitationId: rsvp.invitationId,
    guestId: rsvp.guestId,
    guestName: guestName ?? null,
    name: rsvp.name,
    phone: rsvp.phone,
    attending: rsvp.attending,
    guestCount: rsvp.guestCount,
    events: rsvp.events ?? [],
    meal: rsvp.meal,
    message: rsvp.message,
    createdAt: rsvp.createdAt.toISOString(),
    updatedAt: rsvp.updatedAt.toISOString(),
  }));
}

export async function deleteRsvp(db: Db, invitationId: string, rsvpId: string): Promise<void> {
  const res = await db
    .delete(rsvps)
    .where(and(eq(rsvps.id, rsvpId), eq(rsvps.invitationId, invitationId)))
    .returning({ id: rsvps.id });
  if (!res.length) throw new AppError('NOT_FOUND', 'That response no longer exists.');
}
